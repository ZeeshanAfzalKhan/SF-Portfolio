import * as THREE from 'three';
import { rng } from '../rng';

// Painted surface textures, drawn in code on a 256×256 canvas. They are light,
// near-neutral greys so a material colour tints them; dark seams double as the
// height for the bump in painted(). Each one is built on first use (never at
// import, so tests in jsdom don't touch canvas), seeded so it looks the same on
// every visit, and cached.

export type Surface = 'stone' | 'planks' | 'shingles' | 'plaster';

const SIZE = 256;

/** A grey of brightness `v` (0–1) with a faint warm cast, as a CSS colour. */
const grey = (v: number, a = 1) => {
  const c = (k: number) => Math.round(Math.min(1, Math.max(0, v * k)) * 255);
  return `rgba(${c(1.02)},${c(1)},${c(0.96)},${a})`;
};

/** Sprinkle small dots of random brightness for a hand-painted grain. */
function speckle(g: CanvasRenderingContext2D, r: () => number, n: number, spread: number, size: number) {
  for (let i = 0; i < n; i++) {
    const light = r() > 0.5;
    g.fillStyle = light ? `rgba(255,255,255,${r() * spread})` : `rgba(40,30,20,${r() * spread})`;
    const s = size * (0.5 + r());
    g.fillRect(r() * SIZE, r() * SIZE, s, s);
  }
}

/** Call `draw` at (x, y) and at the copies one tile over wherever the w×h box crosses an edge, so the tile repeats seamlessly. */
function wrapped(x: number, y: number, w: number, h: number, draw: (x: number, y: number) => void) {
  for (const ox of [-SIZE, 0, SIZE])
    for (const oy of [-SIZE, 0, SIZE])
      if (x + ox < SIZE && x + ox + w > 0 && y + oy < SIZE && y + oy + h > 0) draw(x + ox, y + oy);
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** One painted block: a toned body with a light top edge and a shaded bottom edge. */
function block(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, tone: number, radius: number) {
  const grad = g.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, grey(tone + 0.08));
  grad.addColorStop(0.22, grey(tone));
  grad.addColorStop(0.8, grey(tone - 0.02));
  grad.addColorStop(1, grey(tone - 0.12));
  g.fillStyle = grad;
  roundRect(g, x, y, w, h, radius);
  g.fill();
}

const drawers: Record<Surface, (g: CanvasRenderingContext2D, r: () => number) => void> = {
  // Staggered blocks in four courses, with mortar and per-block tone.
  stone(g, r) {
    g.fillStyle = grey(0.6);
    g.fillRect(0, 0, SIZE, SIZE);
    const rows = 4;
    const rh = SIZE / rows;
    for (let row = 0; row < rows; row++) {
      // Block widths that add up to exactly one tile, so each course repeats seamlessly.
      const n = 3 + Math.floor(r() * 2);
      const ws = Array.from({ length: n }, () => 0.7 + r() * 0.6);
      const sum = ws.reduce((a, b) => a + b, 0);
      let x = row % 2 ? rh * 0.6 : 0;
      for (const w0 of ws) {
        const bw = (w0 / sum) * SIZE;
        const tone = 0.84 + r() * 0.15;
        wrapped(x + 3, row * rh + 3, bw - 6, rh - 6, (bx, by) => block(g, bx, by, bw - 6, rh - 6, tone, 9));
        x += bw;
      }
    }
    speckle(g, r, 1400, 0.12, 2);
  },
  // Horizontal boards with grain lines, knots and dark seams.
  planks(g, r) {
    const rows = 6;
    const rh = SIZE / rows;
    g.fillStyle = grey(0.42);
    g.fillRect(0, 0, SIZE, SIZE);
    for (let row = 0; row < rows; row++) {
      const y = row * rh;
      const split = r() * SIZE;
      for (const [x0, x1] of [
        [split - SIZE, split],
        [split, split + SIZE],
      ]) {
        const tone = 0.8 + r() * 0.16;
        wrapped(x0 + 1.5, y + 2, x1 - x0 - 3, rh - 4, (bx, by) => block(g, bx, by, x1 - x0 - 3, rh - 4, tone, 4));
      }
      g.save();
      g.beginPath();
      g.rect(0, y + 3, SIZE, rh - 6);
      g.clip();
      for (let k = 0; k < 5; k++) {
        const gy = y + 6 + r() * (rh - 12);
        const amp = 1 + r() * 2.5;
        const ph = r() * 6;
        g.strokeStyle = `rgba(60,40,25,${0.1 + r() * 0.12})`;
        g.lineWidth = 1 + r();
        g.beginPath();
        for (let x = 0; x <= SIZE; x += 8) {
          const yy = gy + Math.sin((x / SIZE) * Math.PI * 2 * 2 + ph) * amp;
          if (x === 0) g.moveTo(x, yy);
          else g.lineTo(x, yy);
        }
        g.stroke();
      }
      if (r() > 0.4) {
        g.fillStyle = 'rgba(60,40,25,0.25)';
        g.beginPath();
        g.ellipse(r() * SIZE, y + rh / 2, 4, 2.5, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
    speckle(g, r, 600, 0.08, 1.5);
  },
  // Overlapping rounded tiles in offset rows, each shaded darker at its lower lip.
  shingles(g, r) {
    const rows = 6;
    const rh = SIZE / rows;
    const cols = 6;
    const tw = SIZE / cols;
    const h = rh * 1.35;
    const tones = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 0.8 + r() * 0.17));
    g.fillStyle = grey(0.45);
    g.fillRect(0, 0, SIZE, SIZE);
    const tile = (bx: number, by: number, tone: number) => {
      const grad = g.createLinearGradient(0, by, 0, by + h);
      grad.addColorStop(0, grey(tone - 0.1));
      grad.addColorStop(0.4, grey(tone + 0.06));
      grad.addColorStop(0.85, grey(tone));
      grad.addColorStop(1, grey(tone - 0.22));
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(bx + 2, by);
      g.lineTo(bx + tw - 2, by);
      g.lineTo(bx + tw - 2, by + h - tw * 0.4);
      g.quadraticCurveTo(bx + tw - 2, by + h, bx + tw / 2, by + h);
      g.quadraticCurveTo(bx + 2, by + h, bx + 2, by + h - tw * 0.4);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(40,25,15,0.35)';
      g.lineWidth = 2;
      g.stroke();
    };
    const row = (k: number) => {
      const off = k % 2 ? tw / 2 : 0;
      for (let i = 0; i < cols; i++) wrapped(i * tw + off, k * rh, tw, h, (bx, by) => tile(bx, by, tones[k][i]));
    };
    // Bottom row first, so each tile's rounded lip lies over the top of the tile below.
    for (let k = rows - 1; k >= 0; k--) row(k);
    // The bottom row's lips wrap round to the top of the tile, over the first row.
    g.save();
    g.beginPath();
    g.rect(0, 0, SIZE, rh * 0.5);
    g.clip();
    row(rows - 1);
    g.restore();
    speckle(g, r, 900, 0.1, 1.5);
  },
  // Soft plaster: low-frequency blotches and a fine speckle.
  plaster(g, r) {
    g.fillStyle = grey(0.93);
    g.fillRect(0, 0, SIZE, SIZE);
    for (let i = 0; i < 60; i++) {
      const x = r() * SIZE;
      const y = r() * SIZE;
      const rad = 14 + r() * 40;
      const light = r() > 0.5;
      wrapped(x - rad, y - rad, rad * 2, rad * 2, (bx, by) => {
        const grad = g.createRadialGradient(bx + rad, by + rad, 0, bx + rad, by + rad, rad);
        grad.addColorStop(0, light ? 'rgba(255,255,250,0.2)' : 'rgba(150,130,105,0.08)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grad;
        g.fillRect(bx, by, rad * 2, rad * 2);
      });
    }
    speckle(g, r, 2200, 0.1, 1.6);
  },
};

const SEEDS: Record<Surface, number> = { stone: 11, planks: 23, shingles: 37, plaster: 51 };

const cache = new Map<Surface, THREE.CanvasTexture>();

/** The 256×256 repeating texture for a surface, created on first call. */
export function surfaceTexture(surface: Surface): THREE.CanvasTexture {
  let tex = cache.get(surface);
  if (!tex) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    drawers[surface](canvas.getContext('2d')!, rng(SEEDS[surface]));
    tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    cache.set(surface, tex);
  }
  return tex;
}

let shadowTex: THREE.CanvasTexture | null = null;

/** A soft dark radial blob for contact shadows (alpha falls from the centre to clear at the rim). */
export function contactShadowTexture(): THREE.CanvasTexture {
  if (!shadowTex) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const g = canvas.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.75)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    shadowTex = new THREE.CanvasTexture(canvas);
  }
  return shadowTex;
}
