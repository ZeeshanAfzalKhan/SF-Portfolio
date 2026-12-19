import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { prefersReducedMotion, store, useStore } from '../store';
import { buildings, type BuildingDef } from '../village';
import { advanceIntro, buildingPose, clickResponse, landedCount, squash, type Pose } from './anim';
import { MODELS } from './buildings';
import { DustRing, Sparkles } from './effects';
import { Label } from './Label';
import { C } from './materials';
import { GroundShadows } from './props';

/** How much the landing squash is, compared with a click. */
const LANDING_SQUASH = 0.5;
const HIDDEN: Pose = { y: 0, scale: 0, landed: false };

/**
 * Seconds of intro since the village started (null before), built from frame
 * times capped per frame, so a long frame pauses the drop-in instead of
 * skipping it. Call it before the caller's own useFrame and read `.current`
 * there: every caller then advances in step.
 */
function useIntroTime() {
  const started = useStore((s) => s.started);
  const t = useRef<number | null>(null);
  useFrame((_, dt) => {
    t.current = advanceIntro(t.current, started, dt);
  });
  return t;
}

/** A gold ring on the ground that pulses while the building is hovered or selected. */
function SelectionRing({ def, landed, reduced }: { def: BuildingDef; landed: boolean; reduced: boolean }) {
  const on = useStore((s) => s.selected === def.id || s.hovered === def.id);
  const ring = useRef<THREE.Mesh>(null);
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  const visible = landed && on;
  useFrame(({ clock }) => {
    const r = ring.current;
    if (!r || !visible || reduced) return;
    const pulse = Math.sin(clock.elapsedTime * 4.5);
    r.scale.setScalar(1 + 0.03 * pulse);
    material.opacity = 0.75 + 0.2 * pulse;
  });
  return (
    <mesh
      ref={ring}
      visible={visible}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.06, 0]}
      material={material}
      renderOrder={2}
      raycast={() => null}
    >
      <ringGeometry args={[def.footprint, def.footprint + 0.25, 64]} />
    </mesh>
  );
}

/**
 * One building on the island: it drops in after the start (number `order` in
 * the sequence), shows a gold ring while hovered or selected, squashes and
 * sparkles when clicked, and wears a floating label once it has landed.
 */
export function Building({ def, order }: { def: BuildingDef; order: number }) {
  const Model = MODELS[def.kind];
  // The model never changes, so hover and burst re-renders skip its subtree.
  const model = useMemo(() => <Model def={def} />, [Model, def]);
  const clock = useThree((s) => s.clock);
  const reduced = useMemo(prefersReducedMotion, []);
  const intro = useIntroTime();

  const body = useRef<THREE.Group>(null);
  const [landed, setLanded] = useState(false);
  const landedRef = useRef(false);
  const squashFrom = useRef({ at: -Infinity, amount: 1 });
  const [dust, setDust] = useState(0);
  const [sparkles, setSparkles] = useState(0);

  useFrame(() => {
    const t = clock.elapsedTime;
    const pose = intro.current === null ? HIDDEN : buildingPose(intro.current, order, reduced);
    if (pose.landed && !landedRef.current) {
      landedRef.current = true;
      setLanded(true);
      if (!reduced) {
        squashFrom.current = { at: t, amount: LANDING_SQUASH };
        setDust((n) => n + 1);
      }
    }
    const g = body.current;
    if (!g) return;
    const { sx, sy } = reduced ? { sx: 1, sy: 1 } : squash(t - squashFrom.current.at, squashFrom.current.amount);
    g.visible = pose.scale > 0;
    g.position.y = pose.y;
    g.scale.set(pose.scale * sx, pose.scale * sy, pose.scale * sx);
  });

  // If this building is hovered when it goes away, leave the cursor and the store clean.
  useEffect(
    () => () => {
      if (store.get().hovered === def.id) {
        store.set({ hovered: null });
        document.body.style.cursor = '';
      }
    },
    [def.id],
  );

  // Hover is taken even mid-drop (the ring waits for the landing), so a pointer
  // resting where a building lands still counts. A move re-claims it too, in case
  // the label cleared it while R3F still thinks this building is under the pointer.
  const hover = () => {
    if (store.get().hovered !== def.id) store.set({ hovered: def.id });
    document.body.style.cursor = 'pointer';
  };
  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hover();
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (store.get().hovered !== def.id) hover();
  };
  const onOut = () => {
    if (store.get().hovered === def.id) store.set({ hovered: null });
    document.body.style.cursor = '';
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const r = clickResponse(e.delta, landedRef.current, reduced);
    if (r.select) store.set({ selected: def.id });
    if (r.squash) squashFrom.current = { at: clock.elapsedTime, amount: 1 };
    if (r.sparkles) setSparkles((n) => n + 1);
  };

  return (
    <group position={[def.x, 0, def.z]} rotation={[0, def.rotation, 0]}>
      <group ref={body} visible={false} onPointerOver={onOver} onPointerMove={onMove} onPointerOut={onOut} onClick={onClick}>
        {model}
      </group>
      <SelectionRing def={def} landed={landed} reduced={reduced} />
      <DustRing trigger={dust} radius={def.footprint} />
      <Sparkles trigger={sparkles} position={[0, def.height * 0.5, 0]} />
      {landed && <Label def={def} />}
    </group>
  );
}

/** Soft ground shadows under the buildings that have landed, so a shadow never sits on empty grass. */
function LandedShadows() {
  const reduced = useMemo(prefersReducedMotion, []);
  const intro = useIntroTime();
  const [count, setCount] = useState(0);
  useFrame(() => {
    const n = intro.current === null ? 0 : landedCount(intro.current, buildings.length, reduced);
    if (n !== count) setCount(n);
  });
  const items = useMemo(() => buildings.slice(0, count), [count]);
  return <GroundShadows items={items} />;
}

/** Every building in the village, in drop-in order, plus their ground shadows. */
export function Buildings() {
  return (
    <>
      {buildings.map((def, i) => (
        <Building key={def.id} def={def} order={i} />
      ))}
      <LandedShadows />
    </>
  );
}
