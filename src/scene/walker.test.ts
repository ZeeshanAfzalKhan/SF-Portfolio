import { describe, expect, test } from 'vitest';
import { routeBetween } from '../paths';
import { rng } from '../rng';
import { buildings, destinations, doorPoint, PLAZA_HALF_IN } from '../village';
import { DROP_TIME, introDelay } from './anim';
import {
  BOB_HEIGHT, MAX_STEP, PAUSE_MAX, PAUSE_MIN, WALK_SPEED,
  POSE_SIZE, createWalker, easeAngle, poseChanged, homesFor, keepRight, nextDestination, pauseTime, pointAlong, stepWalker, track,
  villagerScale, walkerBob, wrapAngle,
} from './walker';

const guild = destinations.find((b) => b.id === 'guild')!;
const forge = destinations.find((b) => b.id === 'forge')!;

/** A walker that leaves `home` at once (no wait) on the next step. */
const leaving = (home = guild, side = 0.2) => createWalker(home, side, 0);

describe('moving along a polyline', () => {
  const L = track([[0, 0], [3, 0], [3, 4]]);

  test('measures the whole length', () => {
    expect(L.length).toBeCloseTo(7);
  });

  test('finds the point and direction at any distance', () => {
    expect(pointAlong(L, 1.5).p).toEqual([1.5, 0]);
    expect(pointAlong(L, 1.5).dir).toEqual([1, 0]);
    expect(pointAlong(L, 5).p[0]).toBeCloseTo(3);
    expect(pointAlong(L, 5).p[1]).toBeCloseTo(2);
    expect(pointAlong(L, 5).dir).toEqual([0, 1]);
  });

  test('stops at the ends', () => {
    expect(pointAlong(L, -1).p).toEqual([0, 0]);
    expect(pointAlong(L, 99).p).toEqual([3, 4]);
  });

  test('skips zero-length segments', () => {
    const z = track([[1, 1], [1, 1], [1, 3]]);
    expect(z.length).toBeCloseTo(2);
    expect(pointAlong(z, 1).p).toEqual([1, 2]);
    expect(pointAlong(z, 0).dir).toEqual([0, 1]);
  });
});

test('keepRight moves every point to the right of the direction of travel', () => {
  // Walking +z, a villager's right is -x (three.js: facing +z with y up).
  expect(keepRight([[0, 0], [0, 5]], 0.3)).toEqual([[-0.3, 0], [-0.3, 5]]);
  // Walking +x, right is +z.
  const r = keepRight([[0, 0], [5, 0]], 0.3);
  expect(r[0][1]).toBeCloseTo(0.3);
  expect(r[1][1]).toBeCloseTo(0.3);
});

describe('walking', () => {
  test('walks at 1.3 units a second', () => {
    const w = leaving();
    const rand = rng(1);
    stepWalker(w, MAX_STEP, rand); // leaves: picks a route, no distance yet
    expect(w.to).not.toBeNull();
    for (let i = 0; i < 10; i++) stepWalker(w, 0.1, rand);
    expect(w.dist).toBeCloseTo(WALK_SPEED * 1);
  });

  test('sets off from where it stands, with no sidestep across the door', () => {
    const w = leaving(guild, 0.3);
    const [x, z] = [w.x, w.z];
    stepWalker(w, 0.1, rng(1));
    const lane = keepRight(routeBetween(guild, w.to!), 0.3);
    // The walk starts where the villager stood and heads straight for the lane's second point,
    // instead of first crossing to the lane's start on the far side of the door.
    expect(w.route!.pts[0]).toEqual([x, z]);
    expect(w.route!.pts.slice(1)).toEqual(lane.slice(1));
  });

  test('a long frame (a loading stall) moves only one capped step', () => {
    const w = leaving();
    const rand = rng(2);
    stepWalker(w, 0.1, rand);
    stepWalker(w, 5, rand);
    expect(w.dist).toBeCloseTo(WALK_SPEED * MAX_STEP);
  });

  test('arrives at the destination door and pauses there 1-3 s', () => {
    const w = leaving();
    const rand = rng(3);
    stepWalker(w, 0.1, rand);
    const to = w.to!;
    for (let i = 0; i < 2000 && w.to; i++) stepWalker(w, 0.1, rand);
    expect(w.to).toBeNull();
    expect(w.at).toBe(to);
    const [dx, dz] = doorPoint(to);
    expect(Math.hypot(w.x - dx, w.z - dz)).toBeCloseTo(0.2, 5); // stood just to one side of the door
    expect(w.wait).toBeGreaterThanOrEqual(PAUSE_MIN);
    expect(w.wait).toBeLessThanOrEqual(PAUSE_MAX);
  });

  test('stands still while it pauses, then sets off for another door', () => {
    const w = createWalker(forge, 0.2, 1.5);
    const rand = rng(4);
    const [x, z] = [w.x, w.z];
    for (let i = 0; i < 14; i++) stepWalker(w, 0.1, rand);
    expect([w.x, w.z]).toEqual([x, z]);
    expect(w.to).toBeNull();
    for (let i = 0; i < 3; i++) stepWalker(w, 0.1, rand);
    expect(w.to).not.toBeNull();
    expect(w.to).not.toBe(forge);
  });

  test('bobs only while walking, never above 0.08', () => {
    const w = createWalker(forge, 0.2, 1);
    expect(walkerBob(w)).toBe(0);
    const rand = rng(5);
    for (let i = 0; i < 11; i++) stepWalker(w, 0.1, rand);
    for (let i = 0; i < 40; i++) {
      stepWalker(w, 0.05, rand);
      expect(walkerBob(w)).toBeGreaterThanOrEqual(0);
      expect(walkerBob(w)).toBeLessThanOrEqual(BOB_HEIGHT);
    }
  });

  test('six villagers wandering for two minutes never walk into a building or the Keep', () => {
    const rand = rng(6);
    const homes = homesFor(6, rng(7));
    const walkers = homes.map((h, i) => createWalker(h, 0.1 + i * 0.04, rand() * 2));
    // Closest approach, over the whole run, to the Keep's courtyard and to each building's door distance.
    let keepGap = Infinity;
    let doorGap = Infinity;
    let trips = 0;
    for (let step = 0; step < 1200; step++) {
      for (const w of walkers) {
        const was = w.to;
        stepWalker(w, 0.1, rand, walkers.filter((o) => o !== w).map((o) => o.to ?? o.at));
        if (was && !w.to) trips++;
        keepGap = Math.min(keepGap, Math.max(Math.abs(w.x), Math.abs(w.z)) - PLAZA_HALF_IN);
        for (const b of destinations) doorGap = Math.min(doorGap, Math.hypot(w.x - b.x, w.z - b.z) - (b.door ?? b.footprint + 0.2));
      }
    }
    expect(trips).toBeGreaterThan(20);
    expect(keepGap).toBeGreaterThan(0);
    expect(doorGap).toBeGreaterThan(-0.01);
  });
});

describe('pauses', () => {
  test('last between 1 and 3 seconds', () => {
    expect(pauseTime(0)).toBe(1);
    expect(pauseTime(0.5)).toBe(2);
    const rand = rng(8);
    for (let i = 0; i < 500; i++) {
      const p = pauseTime(rand());
      expect(p).toBeGreaterThanOrEqual(1);
      expect(p).toBeLessThan(3);
    }
  });
});

describe('the next destination', () => {
  test('is never the door the villager stands at', () => {
    const rand = rng(9);
    for (const from of destinations) for (let i = 0; i < 100; i++) expect(nextDestination(from, rand)).not.toBe(from);
  });

  test('avoids doors other villagers hold, when it can', () => {
    const rand = rng(10);
    const busy = destinations.slice(1, 6);
    for (let i = 0; i < 100; i++) {
      const next = nextDestination(destinations[0], rand, busy);
      expect(next).not.toBe(destinations[0]);
      expect(busy).not.toContain(next);
    }
  });

  test('falls back to any other door when every door is held', () => {
    const rand = rng(11);
    for (let i = 0; i < 50; i++) expect(nextDestination(guild, rand, destinations)).not.toBe(guild);
  });
});

describe('homes', () => {
  test('are distinct doors while there are enough, and seeded', () => {
    const h = homesFor(6, rng(12));
    expect(new Set(h).size).toBe(6);
    expect(homesFor(6, rng(12))).toEqual(h);
  });
});

describe('turning', () => {
  test('wrapAngle keeps angles within ±π', () => {
    expect(wrapAngle(3 * Math.PI + 0.5)).toBeCloseTo(-Math.PI + 0.5);
    expect(wrapAngle(-Math.PI / 2 - 4 * Math.PI)).toBeCloseTo(-Math.PI / 2);
  });

  test('eases the short way across ±π, never spinning the long way round', () => {
    // From 3 rad to -3 rad is 0.28 rad through π, not 6 rad back through 0.
    let h = 3;
    for (let i = 0; i < 60; i++) {
      const next = easeAngle(h, -3, 1 / 60);
      const moved = wrapAngle(next - h);
      expect(moved).toBeGreaterThanOrEqual(0);
      expect(Math.abs(next)).toBeGreaterThan(2.9);
      h = next;
    }
    expect(Math.abs(wrapAngle(h - -3))).toBeLessThan(0.01);
  });
});

describe('popping in after the intro', () => {
  const lastLanding = introDelay(buildings.length - 1) + DROP_TIME;

  test('hidden before the start and until the last building lands', () => {
    expect(villagerScale(null, 0, false)).toBe(0);
    expect(villagerScale(lastLanding - 0.05, 0, false)).toBe(0);
  });

  test('full size a moment after the last landing, one after another', () => {
    expect(villagerScale(lastLanding + 0.05, 0, false)).toBeGreaterThan(0);
    expect(villagerScale(lastLanding + 0.05, 5, false)).toBe(0);
    expect(villagerScale(lastLanding + 3, 5, false)).toBe(1);
  });

  test('with reduced motion they stand there as soon as the village starts', () => {
    expect(villagerScale(0, 3, true)).toBe(1);
    expect(villagerScale(null, 3, true)).toBe(0);
  });
});

describe('skipping idle frames', () => {
  test('poseChanged reports a villager whose drawn pose moved, and remembers the new one', () => {
    const last = new Float32Array(2 * POSE_SIZE).fill(NaN);
    expect(poseChanged(last, 1, 1, 2, 0.5, 0, 0, 1)).toBe(true); // first frame always draws
    expect(poseChanged(last, 1, 1, 2, 0.5, 0, 0, 1)).toBe(false);
    expect(poseChanged(last, 1, 1, 2, 0.5, 0, 0, 0.9)).toBe(true); // popping in
    expect(poseChanged(last, 1, 1, 2.01, 0.5, 0, 0, 0.9)).toBe(true); // walking
    expect(poseChanged(last, 1, 1, 2.01, 0.5 + 1e-7, 0, 0, 0.9)).toBe(false); // an invisible turn
    expect(poseChanged(last, 0, 1, 2.01, 0.5, 0, 0, 0.9)).toBe(true); // villagers are tracked apart
  });
});
