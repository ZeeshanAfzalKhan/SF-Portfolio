import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box, Cone, Cyl, type V3 } from './parts';
import { C, toon } from './materials';
import { DOCK_ANGLE, onIsland, polar, WINDMILL } from '../layout';

const deg = (d: number) => (d * Math.PI) / 180;
/** The dock starts just inside the point where its direction meets the grass edge. */
const DOCK_START = (() => {
  let r = 10;
  while (onIsland(...polar(r, DOCK_ANGLE))) r += 0.02;
  return r - 0.2;
})();
const DOCK_LEN = 6.4;

// The tower tapers from r1.1 at y0.3 to r0.75 at y3.3; things on its face lean back by the same slope.
const towerR = (y: number) => 1.1 - ((y - 0.3) / 3) * 0.35;
const LEAN = -Math.atan(0.35 / 3);

function Blade({ angle }: { angle: number }) {
  return (
    <group rotation={[0, 0, angle]}>
      <Box size={[0.12, 2.5, 0.08]} position={[0, 1.3, 0]} color={C.woodDark} />
      <Box size={[0.62, 1.85, 0.04]} position={[0.37, 1.5, 0.02]} color="#f4ead2" />
      {[0.9, 1.5, 2.1].map((y) => (
        <Box key={y} size={[0.7, 0.05, 0.06]} position={[0.37, y, 0.05]} color={C.woodDark} shadow={false} />
      ))}
    </group>
  );
}

function Windmill() {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z -= dt * 0.9;
  });
  return (
    // Faces between "outward" and the camera's home corner so the sails read clearly.
    <group position={[WINDMILL[0], 0, WINDMILL[1]]} rotation={[0, deg(20), 0]}>
      <Cyl rt={1.25} rb={1.35} h={0.3} seg={8} position={[0, 0.15, 0]} color={C.stoneDark} />
      <Cyl rt={0.75} rb={1.1} h={3} seg={8} position={[0, 1.8, 0]} color={C.plaster} />
      <Cyl rt={1.06} rb={1.12} h={0.28} seg={8} position={[0, 0.5, 0]} color={C.stone} />
      <Cyl rt={0.8} rb={0.84} h={0.22} seg={8} position={[0, 3.05, 0]} color={C.wood} />
      <Box size={[0.5, 0.85, 0.12]} position={[0, 0.75, towerR(0.75)]} rotation={[LEAN, 0, 0]} color={C.woodDark} />
      <Box size={[0.34, 0.42, 0.1]} position={[0, 2.25, towerR(2.25)]} rotation={[LEAN, 0, 0]} color={C.glow} emissive={C.glow} />
      <Box size={[0.3, 0.36, 0.1]} position={[0, 1.6, -towerR(1.6)]} rotation={[-LEAN, 0, 0]} color={C.glow} emissive={C.glow} />
      <Cone r={1.02} h={1.25} seg={8} position={[0, 3.78, 0]} color={C.roofRed} />
      <Cyl rt={0.18} rb={0.18} h={0.6} position={[0, 3.25, 0.85]} rotation={[Math.PI / 2, 0, 0]} color={C.woodDark} />
      <group ref={blades} position={[0, 3.25, 1.18]}>
        {[0, 1, 2, 3].map((i) => (
          <Blade key={i} angle={(i * Math.PI) / 2} />
        ))}
        <Cyl rt={0.22} rb={0.22} h={0.16} position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} color={C.roofRed} />
      </group>
    </group>
  );
}

function useBoatGeometry() {
  return useMemo(() => {
    // Top-view outline: square stern at -y, pointed bow at +y.
    const outline = (k: number) => {
      const s = new THREE.Shape();
      s.moveTo(-0.45 * k, -0.85 * k);
      s.lineTo(0.45 * k, -0.85 * k);
      s.quadraticCurveTo(0.55 * k, 0.35 * k, 0, 1.0 * k);
      s.quadraticCurveTo(-0.55 * k, 0.35 * k, -0.45 * k, -0.85 * k);
      return s;
    };
    // Lay the outline flat: shape +y becomes +z (the bow), extrusion depth points down.
    const flat = <T extends THREE.BufferGeometry>(g: T) => g.rotateX(Math.PI / 2);
    const hull = flat(
      new THREE.ExtrudeGeometry(outline(1), { depth: 0.38, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, curveSegments: 6 }),
    ).translate(0, 0.38, 0);
    const inner = flat(new THREE.ShapeGeometry(outline(0.82), 6));
    const sail = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 1.25), new THREE.Vector2(0.8, 0)]));
    return { hull, inner, sail };
  }, []);
}

function Boat({ position, rotationY }: { position: V3; rotationY: number }) {
  const ref = useRef<THREE.Group>(null);
  const { hull, inner, sail } = useBoatGeometry();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!ref.current) return;
    ref.current.position.y = Math.sin(t * 1.4) * 0.07;
    ref.current.rotation.z = Math.sin(t * 1.1) * 0.06;
    ref.current.rotation.x = Math.sin(t * 0.9 + 1) * 0.04;
  });
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group ref={ref}>
        <mesh geometry={hull} material={toon(C.roofRed)} castShadow receiveShadow />
        <mesh geometry={inner} material={toon(C.woodDark, undefined, true)} position={[0, 0.36, 0]} receiveShadow />
        <Box size={[0.9, 0.06, 0.22]} position={[0, 0.4, -0.3]} color={C.plank} />
        <Cyl rt={0.04} rb={0.05} h={1.5} seg={6} position={[0, 1.1, 0.25]} color={C.woodDark} />
        <mesh geometry={sail} material={toon('#fff6e0', undefined, true)} position={[0.02, 0.45, 0.22]} rotation={[0, -Math.PI / 2, 0]} castShadow />
        <Box size={[0.03, 0.14, 0.24]} position={[0, 1.82, 0.36]} color={C.sfBlue} />
      </group>
    </group>
  );
}

function Dock() {
  const [x, z] = polar(DOCK_START, DOCK_ANGLE);
  const planks = Math.floor(DOCK_LEN / 0.52);
  return (
    // Local +Z points out to sea.
    <group position={[x, 0, z]} rotation={[0, deg(DOCK_ANGLE), 0]}>
      {Array.from({ length: planks }, (_, i) => (
        <Box key={i} size={[1.5, 0.1, 0.46]} position={[0, 0.06, 0.26 + i * 0.52]} rotation={[0, ((i % 3) - 1) * 0.02, 0]} color={i % 2 ? C.plank : '#b47b47'} />
      ))}
      {[-0.6, 0.6].map((sx) => (
        <Box key={sx} size={[0.14, 0.14, DOCK_LEN]} position={[sx, -0.05, DOCK_LEN / 2]} color={C.woodDark} shadow={false} />
      ))}
      {[1.7, 3.5, 5.2, DOCK_LEN - 0.15].flatMap((pz) =>
        [-0.72, 0.72].map((px) => <Cyl key={`${pz}:${px}`} rt={0.1} rb={0.1} h={1.4} seg={6} position={[px, -0.45, pz]} color={C.woodDark} />),
      )}
      <Cyl rt={0.24} rb={0.24} h={0.5} seg={10} position={[0.42, 0.36, 4.7]} color={C.wood} />
      <Cyl rt={0.25} rb={0.25} h={0.06} seg={10} position={[0.42, 0.5, 4.7]} color={C.woodDark} shadow={false} />
      <Box size={[0.45, 0.45, 0.45]} position={[-0.4, 0.34, 4.2]} rotation={[0, 0.3, 0]} color={C.plank} />
      <Box size={[0.32, 0.32, 0.32]} position={[-0.42, 0.72, 4.22]} rotation={[0, -0.2, 0]} color="#b47b47" />
      <Cyl rt={0.04} rb={0.05} h={1.2} seg={6} position={[0.66, 0.7, DOCK_LEN - 0.2]} color={C.woodDark} />
      <Box size={[0.2, 0.24, 0.2]} position={[0.66, 1.38, DOCK_LEN - 0.2]} color={C.glow} emissive={C.glow} />
      <Box size={[0.26, 0.05, 0.26]} position={[0.66, 1.52, DOCK_LEN - 0.2]} color={C.iron} shadow={false} />
      {/* Angled off the dock axis so the sail reads from the home corner, not edge-on. */}
      <Boat position={[-2, -0.62, DOCK_LEN - 1.4]} rotationY={-0.6} />
    </group>
  );
}

/** Landmarks round the edge: a turning windmill and a dock with a bobbing boat. */
export function Decor() {
  return (
    <group>
      <Windmill />
      <Dock />
    </group>
  );
}
