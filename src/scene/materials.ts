import * as THREE from 'three';

// Shared palette for the whole village.
export const C = {
  grass: '#78c850',
  grassDark: '#5aa83c',
  dirt: '#a8744a',
  rock: '#8a7f73',
  sand: '#f2d99a',
  path: '#e6c88e',
  plaza: '#d9cdb4',
  stone: '#d8d2c6',
  stoneDark: '#a39b8f',
  marble: '#f2efe8',
  plaster: '#f6e7c8',
  wood: '#a86d3f',
  woodDark: '#6e4426',
  plank: '#c08a55',
  roofRed: '#e0503c',
  roofBlue: '#2f86d8',
  roofNavy: '#34529e',
  roofTeal: '#20b39a',
  sfBlue: '#00a1e0',
  teal: '#00d1b2',
  gold: '#f6c443',
  glow: '#ffcf6b',
  ember: '#ff8a3d',
  leaf: '#4fae3c',
  leafDark: '#3c9132',
  white: '#ffffff',
  iron: '#5b5f66',
} as const;

let gradient: THREE.DataTexture | null = null;

/** Three-tone ramp that gives the cel-shaded cartoon look. */
function gradientMap() {
  if (!gradient) {
    const tones = new Uint8Array([110, 185, 255]);
    gradient = new THREE.DataTexture(tones, tones.length, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
}

const cache = new Map<string, THREE.MeshToonMaterial>();

export function toon(color: string, emissive?: string, doubleSide = false) {
  const key = `${color}|${emissive ?? ''}|${doubleSide}`;
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({
      color,
      gradientMap: gradientMap(),
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    });
    if (emissive) {
      m.emissive = new THREE.Color(emissive);
      m.emissiveIntensity = 0.9;
    }
    cache.set(key, m);
  }
  return m;
}

/** A fresh (uncached) toon material, for things that fade individually. */
export function toonUnique(color: string, opts: THREE.MeshToonMaterialParameters = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: gradientMap(), ...opts });
}

/** Small seeded RNG so the forest looks the same on every visit. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Wobbly coastline: radius multiplier for an angle. */
export const coast = (a: number) => 1 + 0.045 * Math.sin(3 * a + 0.4) + 0.03 * Math.sin(7 * a + 1.3) + 0.015 * Math.sin(13 * a);
