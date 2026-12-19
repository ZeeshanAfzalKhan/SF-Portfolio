import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { isClick } from '../camera';
import { prefersReducedMotion, store, useStore } from '../store';
import { buildings, type BuildingDef } from '../village';
import { buildingPose, landedCount, squash } from './anim';
import { MODELS } from './buildings';
import { DustRing, Sparkles } from './effects';
import { Label } from './Label';
import { C } from './materials';
import { GroundShadows } from './props';

/** How much the landing squash is, compared with a click. */
const LANDING_SQUASH = 0.5;

function useRingMaterial() {
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  return material;
}

/**
 * One building on the island: it drops in after the start (number `order` in
 * the sequence), shows a gold ring while hovered or selected, squashes and
 * sparkles when clicked, and wears a floating label once it has landed.
 */
export function Building({ def, order }: { def: BuildingDef; order: number }) {
  const Model = MODELS[def.kind];
  const clock = useThree((s) => s.clock);
  const reduced = useMemo(prefersReducedMotion, []);
  const started = useStore((s) => s.started);
  const startedAt = useStore((s) => s.startedAt);
  const ringOn = useStore((s) => s.selected === def.id || s.hovered === def.id);

  const body = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const ringMaterial = useRingMaterial();
  const [landed, setLanded] = useState(false);
  const landedRef = useRef(false);
  const squashFrom = useRef({ at: -Infinity, amount: 1 });
  const [dust, setDust] = useState(0);
  const [sparkles, setSparkles] = useState(0);

  useFrame(() => {
    const t = clock.elapsedTime;
    const pose = started ? buildingPose(t - startedAt, order, reduced) : { y: 0, scale: 0, landed: false };
    if (pose.landed && !landedRef.current) {
      landedRef.current = true;
      setLanded(true);
      if (!reduced) {
        squashFrom.current = { at: t, amount: LANDING_SQUASH };
        setDust((n) => n + 1);
      }
    }
    const g = body.current;
    if (g) {
      const { sx, sy } = reduced ? { sx: 1, sy: 1 } : squash(t - squashFrom.current.at, squashFrom.current.amount);
      g.visible = pose.scale > 0;
      g.position.y = pose.y;
      g.scale.set(pose.scale * sx, pose.scale * sy, pose.scale * sx);
    }
    const r = ring.current;
    if (r && !reduced) {
      const pulse = Math.sin(t * 4.5);
      r.scale.setScalar(1 + 0.03 * pulse);
      ringMaterial.opacity = 0.75 + 0.2 * pulse;
    }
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

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!landedRef.current) return;
    store.set({ hovered: def.id });
    document.body.style.cursor = 'pointer';
  };
  const onOut = () => {
    if (store.get().hovered === def.id) store.set({ hovered: null });
    document.body.style.cursor = '';
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!landedRef.current || !isClick(e.delta)) return;
    store.set({ selected: def.id });
    squashFrom.current = { at: clock.elapsedTime, amount: 1 };
    setSparkles((n) => n + 1);
  };

  return (
    <group position={[def.x, 0, def.z]} rotation={[0, def.rotation, 0]}>
      <group ref={body} visible={false} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
        <Model def={def} />
      </group>
      <mesh
        ref={ring}
        visible={landed && ringOn}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.06, 0]}
        material={ringMaterial}
        renderOrder={2}
        raycast={() => null}
      >
        <ringGeometry args={[def.footprint, def.footprint + 0.25, 64]} />
      </mesh>
      <DustRing trigger={dust} radius={def.footprint} />
      <Sparkles trigger={sparkles} position={[0, def.height * 0.5, 0]} />
      {landed && <Label def={def} />}
    </group>
  );
}

/**
 * Every building in the village, plus the soft ground shadows under the ones
 * that have landed (so a shadow never sits on empty grass).
 */
export function Buildings() {
  const reduced = useMemo(prefersReducedMotion, []);
  const started = useStore((s) => s.started);
  const startedAt = useStore((s) => s.startedAt);
  const [count, setCount] = useState(0);
  useFrame(({ clock }) => {
    const n = started ? landedCount(clock.elapsedTime - startedAt, buildings.length, reduced) : 0;
    if (n !== count) setCount(n);
  });
  const shadows = useMemo(() => buildings.slice(0, count), [count]);
  return (
    <>
      {buildings.map((def, i) => (
        <Building key={def.id} def={def} order={i} />
      ))}
      <GroundShadows items={shadows} />
    </>
  );
}
