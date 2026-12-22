/**
 * pieces.ts — the map's 2D figures as solid playing pieces (STORY-131, Sami 2026-12-22: "käytä
 * 2d malleja tekstuureina"). A figure's drawing is the texture of a thick piece cut along its
 * own outline: the front and the back swell toward the middle, a wall joins them, and a round
 * base in the owner's colour lies on the ground. A new figure needs nothing of its own here.
 *
 * The light comes from the top left of the view, as on the map, so it is part of the material
 * (a matcap) and does not depend on where on the globe the piece stands.
 */
import * as THREE from 'three';

/** Cells across a drawing in the piece's mesh. */
const CELLS = 48;
/** Half of the piece's thickness at its outline and how much more in the middle, in the drawing's widths. */
const EDGE = 0.03;
const SWELL = 0.06;
/** How far from the outline the swelling reaches its height. */
const REACH = 0.12;
/** The feet of a drawing, from its lower edge (the sprites' centre). */
export const FEET = 0.08;

export interface PieceMesh { position: number[]; uv: number[]; index: number[]; /** Where the wall's triangles begin in the index. */ wall: number }

/**
 * The piece of a drawing, from its alpha (0…255, rows from the top): x −0.5…0.5, y from the
 * feet, z the thickness. The outline is where the alpha crosses half, so soft shadows are left
 * out; along the cells' edges it is found by interpolation (marching squares).
 */
export function pieceMesh(alpha: ArrayLike<number>, size: number, cells = CELLS): PieceMesh {
  const n = cells + 1;
  // Alpha at the grid's corners; the outermost are outside, so that the piece is closed
  const a = new Float32Array(n * n);
  const step = size / cells;
  for (let j = 1; j < cells; j++) for (let i = 1; i < cells; i++) {
    // The mean of the pixels round the corner, so that thin lines are not missed
    let sum = 0, count = 0;
    for (let y = Math.max(0, Math.round((j - 0.5) * step)); y < Math.min(size, (j + 0.5) * step); y++)
      for (let x = Math.max(0, Math.round((i - 0.5) * step)); x < Math.min(size, (i + 0.5) * step); x++) { sum += alpha[y * size + x]; count++; }
    a[j * n + i] = count ? sum / count : 0;
  }
  const HALF = 128;
  const inside = (k: number) => a[k] >= HALF;
  // The outline's points, each on an edge between a corner inside and one outside
  const cut = new Map<number, [number, number]>();
  const between = (p: number, q: number): number => {
    const key = p < q ? p * n * n + q : q * n * n + p;
    if (!cut.has(key)) {
      const t = (HALF - a[p]) / (a[q] - a[p]);
      cut.set(key, [(p % n) + ((q % n) - (p % n)) * t, Math.floor(p / n) + (Math.floor(q / n) - Math.floor(p / n)) * t]);
    }
    return key;
  };
  const position: number[] = [];
  const uv: number[] = [];
  const fronts = new Map<string, number>();
  let outline: [number, number][] = [];
  /** A point's vertex on the front; the back's is the next one. */
  const vertex = (id: string, gx: number, gy: number): number => {
    let v = fronts.get(id);
    if (v === undefined) {
      v = position.length / 3;
      fronts.set(id, v);
      const u = gx / cells, w = 1 - gy / cells;
      let d = Infinity;
      if (id[0] === 'g') for (const [ox, oy] of outline) d = Math.min(d, (ox - gx) ** 2 + (oy - gy) ** 2);
      else d = 0;
      const s = Math.min(1, Math.sqrt(d) / cells / REACH);
      // A quarter circle: steep at the outline, flat in the middle
      const z = EDGE + SWELL * Math.sqrt(1 - (1 - s) ** 2);
      position.push(u - 0.5, w - FEET, z, u - 0.5, w - FEET, -z);
      uv.push(u, w, u, w);
    }
    return v;
  };
  // The cells' polygons first, so that the whole outline is known before the swelling
  const polygons: { id: string; at: [number, number] }[][] = [];
  const edges: [string, string][] = [];
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
    const c = [j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1];
    const mask = c.filter(inside).length;
    if (!mask) continue;
    // Two opposite corners inside are two polygons; else one
    const split = mask === 2 && inside(c[0]) === inside(c[2]);
    const starts = split ? [0, 1, 2, 3].filter(k => inside(c[k])) : [0];
    for (const s of starts) {
      const poly: { id: string; at: [number, number] }[] = [];
      for (let k = 0; k < 4; k++) {
        const p = c[(s + k) % 4], q = c[(s + k + 1) % 4];
        const mine = !split || k === 0;
        if (inside(p) && mine) poly.push({ id: `g${p}`, at: [p % n, Math.floor(p / n)] });
        if (inside(p) !== inside(q) && (!split || k === 0 || k === 3)) { const key = between(p, q); poly.push({ id: `c${key}`, at: cut.get(key)! }); }
      }
      polygons.push(poly);
      poly.forEach((p, k) => {
        const q = poly[(k + 1) % poly.length];
        if (p.id[0] === 'c' && q.id[0] === 'c') edges.push([p.id, q.id]);
      });
    }
  }
  outline = [...cut.values()];
  const index: number[] = [];
  for (const poly of polygons) {
    const v = poly.map(p => vertex(p.id, ...p.at));
    for (let k = 1; k + 1 < v.length; k++) index.push(v[0], v[k], v[k + 1], v[0] + 1, v[k + 1] + 1, v[k] + 1);
  }
  const wall = index.length;
  // The wall has corners of its own, so that its light is its own
  const sides = new Map<string, number>();
  const side = (id: string): number => {
    let v = sides.get(id);
    if (v === undefined) {
      const f = fronts.get(id)!;
      v = position.length / 3;
      sides.set(id, v);
      position.push(...position.slice(f * 3, f * 3 + 6));
      uv.push(...uv.slice(f * 2, f * 2 + 4));
    }
    return v;
  };
  for (const [p, q] of edges) {
    const [v, w] = [side(p), side(q)];
    index.push(v, v + 1, w, w, v + 1, w + 1);
  }
  return { position, uv, index, wall };
}

/** The light on a piece: bright from the top left, dim at the lower right, as a picture of a lit ball. */
function lightTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const light = g.createRadialGradient(44, 38, 4, 60, 58, 72);
  light.addColorStop(0, '#ffffff');
  light.addColorStop(0.6, '#fffaf0');
  light.addColorStop(0.82, '#bdb5b4');
  light.addColorStop(1, '#5a5566');
  g.fillStyle = light;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Where a piece stands and how. */
export interface PiecePlace {
  /** The figure's drawing. */
  map: THREE.CanvasTexture;
  position: THREE.Vector3;
  size: number;
  /** Aside and up in the view from its place, along the ground, in sizes: figures side by side, marks beside the tile's centre. */
  right: number;
  rise: number;
  /** The base's colour, or null for none. */
  base: string | null;
  /** Turned round its own axis, radians; 0 faces the view. */
  yaw: number;
}

/** The smallest angle between a piece's axis and the view's direction: seen from above it leans back, so its drawing still shows. */
const LEAN = THREE.MathUtils.degToRad(58);

/** The pieces on the map, made as they are needed and used again. */
export class PieceLayer {
  readonly group = new THREE.Group();
  private readonly light = lightTexture();
  private readonly geometries = new Map<THREE.Texture, THREE.BufferGeometry>();
  private readonly faces = new Map<THREE.Texture, THREE.MeshMatcapMaterial>();
  private readonly tints = new Map<string, THREE.MeshMatcapMaterial>();
  private readonly baseGeometry = new THREE.CylinderGeometry(0.23, 0.27, 0.07, 28).translate(0, 0.035, 0);
  private readonly pieces: { body: THREE.Mesh; base: THREE.Mesh }[] = [];
  private used = 0;

  /** Drawn with the transparent things, above the roads and the rings, yet hidden by the ground and each other. */
  private material(options: THREE.MeshMatcapMaterialParameters): THREE.MeshMatcapMaterial {
    return new THREE.MeshMatcapMaterial({ matcap: this.light, transparent: true, ...options });
  }

  private tint(color: string): THREE.MeshMatcapMaterial {
    let m = this.tints.get(color);
    if (!m) this.tints.set(color, m = this.material({ color: new THREE.Color(color) }));
    return m;
  }

  private geometry(map: THREE.CanvasTexture): THREE.BufferGeometry {
    let g = this.geometries.get(map);
    if (!g) {
      const canvas = map.image as HTMLCanvasElement;
      const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
      const mesh = pieceMesh(Uint8Array.from({ length: canvas.width * canvas.height }, (_, k) => data[k * 4 + 3]), canvas.width);
      g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(mesh.position, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(mesh.uv, 2));
      g.setIndex(mesh.index);
      g.computeVertexNormals();
      g.addGroup(0, mesh.wall, 0);
      g.addGroup(mesh.wall, mesh.index.length - mesh.wall, 1);
      this.geometries.set(map, g);
      this.faces.set(map, this.material({ map }));
    }
    return g;
  }

  /** Begin a frame: every piece is placed again. */
  begin(): void {
    this.used = 0;
  }

  put(p: PiecePlace, camera: THREE.Camera): void {
    let piece = this.pieces[this.used++];
    if (!piece) {
      piece = { body: new THREE.Mesh(), base: new THREE.Mesh(this.baseGeometry) };
      piece.body.renderOrder = 12;
      piece.base.renderOrder = 11;
      piece.body.castShadow = piece.base.castShadow = true;
      this.pieces.push(piece);
      this.group.add(piece.body, piece.base);
    }
    const { body, base } = piece;
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const top = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const back = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 2);
    const ground = p.position.clone().normalize();
    // Its axis: the ground's normal, leaned toward the top of the view until the drawing shows
    const angle = Math.max(LEAN, Math.acos(THREE.MathUtils.clamp(ground.dot(back), -1, 1)));
    const axis = back.clone().multiplyScalar(Math.cos(angle)).addScaledVector(top, Math.sin(angle));
    const front = back.clone().multiplyScalar(Math.sin(angle)).addScaledVector(top, -Math.cos(angle));
    body.geometry = this.geometry(p.map);
    body.material = [this.faces.get(p.map)!, this.tint(p.base ?? '#5d4a3a')];
    body.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, axis, front)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.yaw));
    body.scale.setScalar(p.size);
    // Moved along the ground, never into it
    const along = top.clone().addScaledVector(ground, -top.dot(ground)).normalize();
    const foot = p.position.clone().addScaledVector(right, p.right * p.size).addScaledVector(along, p.rise * p.size);
    base.visible = p.base !== null;
    if (p.base !== null) {
      base.material = this.tint(p.base);
      base.position.copy(foot);
      base.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ground);
      base.scale.setScalar(p.size);
      foot.addScaledVector(ground, 0.06 * p.size);
    }
    body.position.copy(foot);
    body.visible = true;
  }

  /** End a frame: the pieces not placed are hidden. */
  end(): void {
    for (let i = this.used; i < this.pieces.length; i++) this.pieces[i].body.visible = this.pieces[i].base.visible = false;
  }

  /** Pieces shown, for the tests. */
  get count(): number {
    return this.used;
  }
}
