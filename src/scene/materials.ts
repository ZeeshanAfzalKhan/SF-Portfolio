import * as THREE from 'three';
import { surfaceTexture, type Surface } from './textures';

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
  // Warm building stone for the painted style: walls and their darker footings.
  wallStone: '#ebdfc9',
  baseStone: '#b8a891',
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

export type PaintedSurface = Surface | 'plain';

/** World units one texture tile covers, and how strongly its seams emboss. */
const SURFACES: Record<Surface, { tile: number; bump: number }> = {
  stone: { tile: 1.8, bump: 1.3 },
  planks: { tile: 1.4, bump: 1.1 },
  shingles: { tile: 1.1, bump: 1.4 },
  plaster: { tile: 2.2, bump: 0.5 },
};

const VERT_PARS = /* glsl */ `
varying vec3 vTriPos;
varying vec3 vTriN;
varying float vTriY;
`;

// The surface is projected from three sides in the mesh's own space (after any
// instance transform), so it needs no UVs and keeps its scale on every shape.
// Parts merged by StaticBatch (batch.ts) have their transforms baked in, so they
// project in the batch root's space (the building's), not each part's own.
const VERT_MAIN = /* glsl */ `
vec4 triP = vec4(transformed, 1.0);
vec3 triN = objectNormal;
#ifdef USE_INSTANCING
  triP = instanceMatrix * triP;
  triN = mat3(instanceMatrix) * triN;
#endif
vTriPos = triP.xyz;
vTriN = triN;
vTriY = (modelMatrix * triP).y;
`;

const FRAG_PARS = /* glsl */ `
varying vec3 vTriPos;
varying vec3 vTriN;
varying float vTriY;
uniform float triAo;
#ifdef TRI_TEX
uniform sampler2D triMap;
uniform float triScale;
uniform float triBump;
// Screen-space bump (as in three's bumpmap chunk), guarded so a degenerate
// pixel keeps its normal instead of turning into NaN (which bloom would smear).
vec3 triPerturb(vec3 pos, vec3 n, vec2 dH, float face) {
  vec3 dx = dFdx(pos);
  vec3 dy = dFdy(pos);
  if (dot(dx, dx) < 1e-12 || dot(dy, dy) < 1e-12) return n;
  vec3 sx = normalize(dx);
  vec3 sy = normalize(dy);
  vec3 r1 = cross(sy, n);
  vec3 r2 = cross(n, sx);
  float det = dot(sx, r1) * face;
  vec3 v = abs(det) * n - sign(det) * (dH.x * r1 + dH.y * r2);
  return dot(v, v) < 1e-12 ? n : normalize(v);
}
#endif
`;

const FRAG_MAP = /* glsl */ `
vec3 triNn = normalize(vTriN + vec3(0.0, 1e-4, 0.0));
#ifdef TRI_TEX
  vec3 triW = pow(abs(triNn), vec3(4.0));
  triW /= triW.x + triW.y + triW.z + 1e-5;
  vec3 triS = vTriPos * triScale;
  // Sides map (horizontal, vertical); tops map (z, x) so roof courses run along a ridge on local z.
  vec3 triTex = texture2D(triMap, triS.zy).rgb * triW.x
    + texture2D(triMap, triS.zx).rgb * triW.y
    + texture2D(triMap, triS.xy).rgb * triW.z;
  diffuseColor.rgb *= triTex;
#endif
// Painted-in shading: walls darken softly towards the ground.
diffuseColor.rgb *= mix(1.0, mix(1.0 - triAo, 1.0, smoothstep(0.0, 1.1, vTriY)), 1.0 - abs(triNn.y));
`;

const FRAG_NORMAL = /* glsl */ `
#ifdef TRI_TEX
  float triH = dot(triTex, vec3(0.3333));
  normal = triPerturb(-vViewPosition, normal, vec2(dFdx(triH), dFdy(triH)) * triBump, faceDirection);
#endif
`;

const painters = new Map<string, THREE.MeshStandardMaterial>();

/**
 * Painted material for the richer building style: MeshStandardMaterial with a
 * code-drawn surface texture tinted by `color`, embossed along its seams, and a
 * soft darkening at the foot of walls. Gold gets a little metal and gloss.
 * Cached by its arguments.
 */
export function painted(surface: PaintedSurface, color: string, emissive?: string, doubleSide = false): THREE.MeshStandardMaterial {
  const key = `${surface}|${color}|${emissive ?? ''}|${doubleSide}`;
  let m = painters.get(key);
  if (m) return m;
  const gold = color === C.gold;
  m = new THREE.MeshStandardMaterial({
    color,
    roughness: gold ? 0.35 : 0.82,
    metalness: gold ? 0.45 : 0,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });
  if (emissive) {
    m.emissive = new THREE.Color(emissive);
    m.emissiveIntensity = gold ? 0.35 : 3;
  }
  const tex = surface === 'plain' ? null : surfaceTexture(surface);
  const spec = surface === 'plain' ? null : SURFACES[surface];
  m.onBeforeCompile = (shader) => {
    shader.uniforms.triAo = { value: emissive ? 0 : 0.22 };
    if (tex && spec) {
      shader.uniforms.triMap = { value: tex };
      shader.uniforms.triScale = { value: 1 / spec.tile };
      shader.uniforms.triBump = { value: spec.bump };
    }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\n${VERT_MAIN}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${tex ? '#define TRI_TEX\n' : ''}${FRAG_PARS}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${FRAG_MAP}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${FRAG_NORMAL}`);
  };
  m.customProgramCacheKey = () => (tex ? 'painted-tex' : 'painted-plain');
  painters.set(key, m);
  return m;
}

export { rng } from '../rng';
