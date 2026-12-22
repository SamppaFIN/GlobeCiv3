import { describe, expect, it } from 'vitest';
import { FEET, pieceMesh, type PieceMesh } from './pieces';

/** The solid pieces cut from the flat drawings (STORY-131). */

const SIZE = 128;
const drawing = (inside: (x: number, y: number) => boolean) => Uint8Array.from({ length: SIZE * SIZE }, (_, k) => (inside(k % SIZE, Math.floor(k / SIZE)) ? 255 : 0));
const disc = drawing((x, y) => Math.hypot(x - 64, y - 64) < 40);
const ringed = drawing((x, y) => { const d = Math.hypot(x - 64, y - 64); return d < 50 && d > 20; });
const apart = drawing((x, y) => Math.hypot(x - 30, y - 64) < 15 || Math.hypot(x - 98, y - 64) < 15);

/** Volume by the divergence theorem: right only for a closed mesh with its faces outward. */
function volume(m: PieceMesh): number {
  let v = 0;
  const p = (k: number) => m.position.slice(m.index[k] * 3, m.index[k] * 3 + 3);
  for (let k = 0; k < m.index.length; k += 3) {
    const [a, b, c] = [p(k), p(k + 1), p(k + 2)];
    v += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
  }
  return v;
}

/** Every edge is walked once each way: no holes, no face turned inside out. */
function closed(m: PieceMesh): boolean {
  const id = (k: number) => m.position.slice(m.index[k] * 3, m.index[k] * 3 + 3).map(x => x.toFixed(5)).join();
  const walks = new Map<string, number>();
  for (let k = 0; k < m.index.length; k += 3) for (let e = 0; e < 3; e++) {
    const [a, b] = [id(k + e), id(k + (e + 1) % 3)];
    walks.set(`${a}>${b}`, (walks.get(`${a}>${b}`) ?? 0) + 1);
    walks.set(`${b}>${a}`, (walks.get(`${b}>${a}`) ?? 0) - 1);
  }
  return [...walks.values()].every(n => n === 0);
}

describe('a piece cut from a drawing (STORY-131)', () => {
  it.each([['a disc', disc], ['a ring with a hole', ringed], ['two parts', apart]])('%s is a closed solid facing outward', (_, alpha) => {
    const m = pieceMesh(alpha, SIZE);
    expect(closed(m)).toBe(true);
    expect(volume(m)).toBeGreaterThan(0);
  });

  it('keeps the outline of the drawing and stands on its feet', () => {
    const m = pieceMesh(disc, SIZE);
    const xs = m.position.filter((_, k) => k % 3 === 0), ys = m.position.filter((_, k) => k % 3 === 1);
    expect(Math.max(...xs)).toBeCloseTo(40 / SIZE, 1);
    expect(Math.min(...ys)).toBeCloseTo(0.5 - 40 / SIZE - FEET, 1);
  });

  it('shows the drawing on both sides: a point\'s place in the texture is its place in the piece', () => {
    const m = pieceMesh(ringed, SIZE);
    for (let v = 0; v < m.uv.length / 2; v++) {
      expect(m.uv[v * 2]).toBeCloseTo(m.position[v * 3] + 0.5, 6);
      expect(m.uv[v * 2 + 1]).toBeCloseTo(m.position[v * 3 + 1] + FEET, 6);
    }
  });

  it('is thickest in the middle', () => {
    const m = pieceMesh(disc, SIZE);
    const at = (r: (d: number) => boolean) => m.position.flatMap((x, k) => (k % 3 === 0 && r(Math.hypot(x, m.position[k + 1] + FEET - 0.5)) ? [m.position[k + 2]] : []));
    expect(Math.max(...at(d => d < 0.05))).toBeGreaterThan(Math.max(...at(d => d > 0.305)) * 1.5);
  });

  it('an empty drawing has no piece, and a soft shadow is left out', () => {
    expect(pieceMesh(new Uint8Array(SIZE * SIZE), SIZE).index).toHaveLength(0);
    expect(pieceMesh(new Uint8Array(SIZE * SIZE).fill(90), SIZE).index).toHaveLength(0);
  });
});
