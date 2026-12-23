/**
 * unitLayer.ts — units on the map (design 2b): a figure at each unit's tile centre,
 * an accent ring at the selected unit's feet, scout paths as dotted ink, the settler's
 * way as an accent dash to a dashed circle at the city site, and the exploration flag.
 * Improvements (STORY-033): roads as ink ribbons between tile centres, irrigation and mines
 * as marks beside the tile centre. Each city's area has an accent border along the tile
 * edges, which grows with the city (STORY-039). Bandits (STORY-034) are rust-red figures with their way
 * to the city as a rust dotted line.
 *
 * Every object sits at a tile centre with its geometry relative to it, so the float64
 * object matrix keeps positions exact at deep zoom (as the surface tiles do).
 *
 * With `solid` the figures are 3D pieces with these drawings as their textures (pieces.ts,
 * STORY-131); the lines, the borders and the ring stay as they are.
 */
import * as THREE from 'three';
import { RIVALS } from '../game/rivals';
import { neighbors, tileCenter } from './hexTiles';
import { tilesInRings } from '../game/pathfinding';
import { oklchToSrgb } from './colors';
import type { Unit } from '../game/units';
import type { ImprovementKind } from '../game/improvements';
import type { Bandit } from '../game/raids';
import { isShip, SHIP_LIST, type Ship } from '../game/ships';
import { PLANE_LIST, type Plane } from '../game/planes';
import { FEET, PieceLayer } from './pieces';

const INK = new THREE.Color().setRGB(...oklchToSrgb(0.82, 0.04, 80), THREE.SRGBColorSpace);
const INK_DARK = `rgb(${oklchToSrgb(0.26, 0.03, 60).map(v => Math.round(v * 255)).join(',')})`;
const INK_CSS = `rgb(${oklchToSrgb(0.82, 0.04, 80).map(v => Math.round(v * 255)).join(',')})`;
const ACCENT = '#9184d9';
const ACCENT_LIGHT = '#b5abfc';
const RUST = `rgb(${oklchToSrgb(0.6, 0.15, 35).map(v => Math.round(v * 255)).join(',')})`;
const WATER_CSS = `rgb(${oklchToSrgb(0.72, 0.11, 230).map(v => Math.round(v * 255)).join(',')})`;
/** A rival's colour for its houses (STORY-068). */
const rivalCss = (k: number) => `rgb(${oklchToSrgb(...(RIVALS[k].color as unknown as [number, number, number])).map(v => Math.round(v * 255)).join(', ')})`;
/** How far a solid piece is turned from the view, so that its thickness shows (STORY-131). */
const TURN = 0.5;
/** Height above the surface, in radii: keeps the layer over the terrain without visible float. */
const LIFT = 1e-6;

type Figure = 'scout' | 'settler' | 'worker' | 'caravan' | 'warrior' | 'phalanx' | 'musketeer' | 'horseman' | 'swordsman' | 'chariot' | 'knight' | 'catapult' | 'rifleman' | 'cannon' | 'mechinf' | 'armor' | 'artillery' | Plane | Ship | 'rail' | 'city' | 'native' | 'rival0' | 'rival1' | 'rival2' | 'camp' | 'ring' | 'flag' | 'irrigation' | 'mine' | 'bandit';

/**
 * Simple figures drawn once: a pawn with a staff (scout), a pack (settler) or a spear and
 * a shield (soldier), a city of three houses, the ring and the flag.
 */
function figureTexture(kind: Figure): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.lineJoin = g.lineCap = 'round';
  if (kind === 'ring') {
    g.strokeStyle = ACCENT_LIGHT;
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(64, 64, 54, 24, 0, 0, Math.PI * 2);
    g.stroke();
  } else if (kind === 'flag') {
    g.strokeStyle = INK_DARK;
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(52, 118); g.lineTo(52, 18); g.stroke();
    g.fillStyle = ACCENT;
    g.beginPath(); g.moveTo(52, 20); g.quadraticCurveTo(80, 10, 104, 24); g.quadraticCurveTo(80, 40, 52, 56); g.closePath(); g.fill();
    g.stroke();
  } else if (kind === 'irrigation') {
    // Three furrows of water, outlined in dark ink
    g.lineWidth = 16;
    g.strokeStyle = INK_DARK;
    for (const y of [40, 64, 88]) { g.beginPath(); g.moveTo(24, y + 10); g.lineTo(104, y - 10); g.stroke(); }
    g.lineWidth = 8;
    g.strokeStyle = WATER_CSS;
    for (const y of [40, 64, 88]) { g.beginPath(); g.moveTo(24, y + 10); g.lineTo(104, y - 10); g.stroke(); }
  } else if (kind === 'mine') {
    // A dark heap with a light pick
    g.fillStyle = INK_DARK;
    g.beginPath(); g.moveTo(10, 112); g.quadraticCurveTo(64, 20, 118, 112); g.closePath(); g.fill();
    g.strokeStyle = INK_CSS;
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(46, 100); g.lineTo(80, 50); g.stroke();
    g.beginPath(); g.moveTo(58, 46); g.quadraticCurveTo(82, 38, 98, 58); g.stroke();
  } else if (kind === 'bandit') {
    // A hooded figure with a club, in rust
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(64, 116, 28, 8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = RUST;
    g.strokeStyle = INK_DARK;
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(44, 114); g.lineTo(50, 58); g.quadraticCurveTo(64, 46, 78, 58); g.lineTo(84, 114); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(48, 50); g.quadraticCurveTo(64, 8, 80, 50); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 9;
    g.beginPath(); g.moveTo(90, 100); g.lineTo(104, 34); g.stroke();
  } else if (kind === 'camp') {
    // Two tents of the nomads in rust (STORY-066)
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(64, 112, 54, 10, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK_DARK;
    g.lineWidth = 5;
    for (const [x, w, h] of [[16, 52, 56], [58, 58, 70]]) {
      g.fillStyle = RUST;
      g.beginPath(); g.moveTo(x, 110); g.lineTo(x + w / 2, 110 - h); g.lineTo(x + w, 110); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = INK_DARK;
      g.beginPath(); g.moveTo(x + w / 2 - 7, 110); g.lineTo(x + w / 2, 88); g.lineTo(x + w / 2 + 7, 110); g.closePath(); g.fill();
    }
  } else if (kind === 'rail') {
    // Two rails over their sleepers (STORY-122)
    g.strokeStyle = INK_DARK;
    g.lineWidth = 12;
    for (const x of [26, 52, 78, 104]) { g.beginPath(); g.moveTo(x - 6, 100); g.lineTo(x + 6, 32); g.stroke(); }
    g.strokeStyle = INK_CSS;
    g.lineWidth = 8;
    for (const y of [48, 84]) { g.beginPath(); g.moveTo(10, y); g.lineTo(118, y); g.stroke(); }
  } else if (isShip(kind)) {
    drawShip(g, kind);
  } else if (kind === 'mechinf' || kind === 'armor' || kind === 'artillery' || kind === 'fighter' || kind === 'bomber') {
    drawMachine(g, kind);
  } else if (kind === 'cannon') {
    // A long barrel on its carriage and one great wheel (STORY-122)
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(64, 116, 50, 9, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK_DARK;
    g.lineWidth = 12;
    g.beginPath(); g.moveTo(52, 84); g.lineTo(14, 112); g.stroke();
    g.lineWidth = 26;
    g.beginPath(); g.moveTo(40, 78); g.lineTo(108, 46); g.stroke();
    g.strokeStyle = INK_CSS;
    g.lineWidth = 16;
    g.beginPath(); g.moveTo(41, 77); g.lineTo(107, 46); g.stroke();
    g.lineWidth = 6;
    g.strokeStyle = INK_DARK;
    g.fillStyle = INK_CSS;
    g.beginPath(); g.arc(58, 92, 24, 0, Math.PI * 2); g.fill(); g.stroke();
    for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; g.beginPath(); g.moveTo(58 - 24 * Math.cos(a), 92 - 24 * Math.sin(a)); g.lineTo(58 + 24 * Math.cos(a), 92 + 24 * Math.sin(a)); g.stroke(); }
  } else if (kind === 'catapult') {
    // A frame on two wheels with a throwing arm and its stone (STORY-064)
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(64, 116, 50, 9, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = INK_CSS;
    g.strokeStyle = INK_DARK;
    g.lineWidth = 5;
    g.fillRect(18, 78, 92, 18); g.strokeRect(18, 78, 92, 18);
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(40, 80); g.lineTo(96, 22); g.stroke();
    g.fillStyle = INK_DARK;
    g.beginPath(); g.arc(98, 20, 11, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6;
    for (const x of [36, 92]) { g.fillStyle = INK_CSS; g.beginPath(); g.arc(x, 102, 13, 0, Math.PI * 2); g.fill(); g.stroke(); }
  } else if (kind === 'city' || kind === 'native' || kind.startsWith('rival')) {
    // Three houses on a shadow, light from the top left: lit walls in ink, dark roofs; a
    // city-state's walls are rust (STORY-063)
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(64, 112, 58, 12, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK_DARK;
    g.lineWidth = 5;
    for (const [x, y, w, h] of [[14, 70, 34, 38], [46, 50, 38, 58], [82, 72, 32, 36]]) {
      g.fillStyle = kind === 'native' ? RUST : kind.startsWith('rival') ? rivalCss(Number(kind.slice(5))) : INK_CSS;
      g.fillRect(x, y, w, h);
      g.strokeRect(x, y, w, h);
      g.fillStyle = INK_DARK;
      g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + w / 2, y - h * 0.45); g.lineTo(x + w + 4, y); g.closePath(); g.fill();
    }
  } else {
    // Shadow at the feet, body, head; light from the top left (design)
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(64, 116, 28, 8, 0, 0, Math.PI * 2); g.fill();
    if (kind === 'settler') {
      g.fillStyle = INK_DARK;
      g.fillRect(70, 52, 26, 34);
    }
    // Attackers (STORY-064): a horse under the rider, or a wheel beside the driver
    if (kind === 'horseman' || kind === 'knight') {
      g.fillStyle = INK_DARK;
      g.beginPath(); g.ellipse(64, 92, 46, 16, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(106, 70, 10, 18, 0.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK_DARK;
      g.lineWidth = 7;
      for (const x of [30, 46, 82, 98]) { g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 120); g.stroke(); }
    }
    if (kind === 'caravan') {
      // A pack animal behind the driver (STORY-121): its body, legs and neck, and a bale on its back
      g.fillStyle = INK_DARK;
      g.beginPath(); g.ellipse(34, 84, 26, 14, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(12, 64, 7, 14, -0.4, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK_DARK;
      g.lineWidth = 6;
      for (const x of [18, 28, 42, 52]) { g.beginPath(); g.moveTo(x, 92); g.lineTo(x, 118); g.stroke(); }
      g.fillStyle = INK_CSS;
      g.lineWidth = 4;
      g.beginPath(); g.rect(20, 52, 30, 22); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(20, 63); g.lineTo(50, 63); g.stroke();
    }
    if (kind === 'chariot') {
      g.strokeStyle = INK_DARK;
      g.lineWidth = 7;
      g.beginPath(); g.arc(36, 96, 22, 0, Math.PI * 2); g.stroke();
      for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; g.beginPath(); g.moveTo(36 - 22 * Math.cos(a), 96 - 22 * Math.sin(a)); g.lineTo(36 + 22 * Math.cos(a), 96 + 22 * Math.sin(a)); g.stroke(); }
    }
    g.fillStyle = INK_CSS;
    g.strokeStyle = INK_DARK;
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(46, 114); g.lineTo(52, 60); g.quadraticCurveTo(64, 50, 76, 60); g.lineTo(82, 114); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(64, 38, 15, 0, Math.PI * 2); g.fill(); g.stroke();
    if (kind === 'scout') {
      g.beginPath(); g.moveTo(92, 26); g.lineTo(84, 116); g.stroke();
    }
    if (kind === 'worker') {
      // A spade over the shoulder (STORY-093): the handle, and the blade at the foot
      g.beginPath(); g.moveTo(100, 18); g.lineTo(86, 100); g.stroke();
      g.fillStyle = INK_DARK;
      g.beginPath(); g.moveTo(76, 98); g.lineTo(96, 102); g.lineTo(92, 122); g.lineTo(74, 118); g.closePath(); g.fill();
    }
    if (kind === 'phalanx') {
      // A long spear and a big round shield
      g.beginPath(); g.moveTo(100, 2); g.lineTo(90, 116); g.stroke();
      g.fillStyle = INK_DARK;
      g.beginPath(); g.arc(44, 80, 24, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK_CSS;
      g.lineWidth = 3;
      g.beginPath(); g.arc(44, 80, 14, 0, Math.PI * 2); g.stroke();
    }
    if (kind === 'swordsman' || kind === 'horseman' || kind === 'chariot') {
      // A short sword with a crossguard
      g.beginPath(); g.moveTo(88, 96); g.lineTo(104, 20); g.stroke();
      g.beginPath(); g.moveTo(84, 82); g.lineTo(102, 86); g.stroke();
    }
    if (kind === 'musketeer') {
      // A long gun over the shoulder and a brimmed hat (STORY-124)
      g.lineWidth = 9;
      g.beginPath(); g.moveTo(84, 84); g.lineTo(104, 10); g.stroke();
      g.lineWidth = 14;
      g.beginPath(); g.moveTo(80, 100); g.lineTo(85, 82); g.stroke();
      g.fillStyle = INK_DARK;
      g.beginPath(); g.ellipse(64, 27, 26, 6, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(64, 20, 14, 10, 0, 0, Math.PI * 2); g.fill();
    }
    if (kind === 'rifleman') {
      // A rifle with its bayonet upright and a peaked cap (STORY-122)
      g.lineWidth = 8;
      g.beginPath(); g.moveTo(94, 112); g.lineTo(98, 34); g.stroke();
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(98, 34); g.lineTo(99, 6); g.stroke();
      g.fillStyle = INK_DARK;
      g.fillRect(49, 16, 30, 13);
      g.beginPath(); g.ellipse(74, 30, 18, 4, 0, 0, Math.PI * 2); g.fill();
      g.lineWidth = 5;
      g.beginPath(); g.moveTo(52, 64); g.lineTo(78, 100); g.stroke();
    }
    if (kind === 'knight') {
      // A couched lance, a visor and a plume (STORY-124)
      g.lineWidth = 7;
      g.beginPath(); g.moveTo(52, 86); g.lineTo(124, 44); g.stroke();
      g.beginPath(); g.moveTo(54, 38); g.lineTo(76, 38); g.stroke();
      g.fillStyle = RUST;
      g.beginPath(); g.moveTo(62, 24); g.quadraticCurveTo(48, 2, 34, 16); g.quadraticCurveTo(48, 16, 56, 28); g.closePath(); g.fill();
    }
    if (kind === 'warrior') {
      g.beginPath(); g.moveTo(96, 8); g.lineTo(88, 116); g.stroke();
      g.fillStyle = INK_DARK;
      g.beginPath(); g.ellipse(42, 82, 14, 20, 0, 0, Math.PI * 2); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** The modern and the atomic age's machines from their side (STORY-123): tracks and turrets, a long gun, and planes on their wheels. */
function drawMachine(g: CanvasRenderingContext2D, kind: 'mechinf' | 'armor' | 'artillery' | Plane): void {
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath(); g.ellipse(64, 116, 54, 8, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INK_DARK;
  g.lineJoin = g.lineCap = 'round';
  const shape = (pts: [number, number][], fill: string) => {
    g.lineWidth = 5;
    g.fillStyle = fill;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath(); g.fill(); g.stroke();
  };
  const line = (x0: number, y0: number, x1: number, y1: number, width: number, style = INK_DARK) => {
    g.strokeStyle = style;
    g.lineWidth = width;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = INK_DARK;
  };
  const wheel = (x: number, y: number, r: number) => { g.lineWidth = 5; g.fillStyle = INK_CSS; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); };
  if (kind === 'armor' || kind === 'mechinf') {
    // The track with its wheels, the hull, and a turret or a troop cabin
    shape([[10, 98], [20, 86], [108, 86], [118, 98], [108, 114], [20, 114]], INK_DARK);
    for (const x of [28, 46, 64, 82, 100]) { g.fillStyle = INK_CSS; g.beginPath(); g.arc(x, 100, 7, 0, Math.PI * 2); g.fill(); }
    shape([[8, 72], [22, 62], [110, 62], [120, 76], [108, 86], [18, 86]], INK_CSS);
    if (kind === 'armor') {
      line(76, 48, 124, 42, 15);
      line(78, 48, 122, 42.6, 7, INK_CSS);
      shape([[36, 62], [42, 38], [78, 38], [86, 62]], INK_CSS);
      shape([[50, 38], [50, 30], [66, 30], [66, 38]], INK_DARK);
    } else {
      shape([[14, 62], [20, 34], [80, 34], [100, 62]], INK_CSS);
      g.fillStyle = INK_DARK;
      for (const x of [28, 44, 60]) g.fillRect(x, 44, 9, 9);
      line(58, 28, 88, 18, 6);
      g.fillRect(46, 22, 20, 12);
    }
  } else if (kind === 'artillery') {
    // A long howitzer raised high over its shield, two wheels and the trail
    line(52, 88, 10, 112, 11);
    line(48, 82, 112, 18, 22);
    line(49, 81, 111, 19, 12, INK_CSS);
    line(104, 14, 118, 28, 9);
    shape([[56, 46], [72, 58], [64, 94], [46, 88]], INK_CSS);
    wheel(62, 98, 17);
    line(62, 84, 62, 112, 4); line(48, 98, 76, 98, 4);
  } else {
    const big = kind === 'bomber';
    // The wheels first, then the body from the tail to the nose, the wing, the fin and the propellers
    line(46, 78, 46, 104, 6); line(big ? 88 : 80, 78, big ? 88 : 80, 104, 6);
    wheel(46, 106, 8); wheel(big ? 88 : 80, 106, 8);
    shape(big ? [[4, 56], [30, 46], [104, 44], [122, 58], [116, 76], [36, 78]] : [[8, 54], [40, 48], [92, 46], [110, 60], [96, 76], [44, 76]], INK_CSS);
    shape(big ? [[4, 58], [6, 18], [22, 18], [34, 50]] : [[8, 56], [10, 24], [24, 24], [36, 52]], RUST);
    // The canopy
    shape(big ? [[88, 45], [94, 32], [108, 34], [114, 50]] : [[58, 48], [64, 32], [80, 32], [88, 47]], INK_DARK);
    shape(big ? [[30, 66], [84, 60], [92, 70], [40, 86]] : [[36, 66], [80, 60], [86, 70], [42, 82]], INK_DARK);
    if (big) { for (const x of [58, 78]) { shape([[x - 9, 62], [x + 9, 60], [x + 9, 72], [x - 9, 74]], INK_CSS); line(x + 11, 48, x + 11, 86, 5); } }
    else line(114, 36, 114, 84, 6);
  }
}

/** A ship from its side (STORY-122): sails on masts, or a hull with funnels and guns. */
function drawShip(g: CanvasRenderingContext2D, kind: Ship): void {
  g.fillStyle = 'rgba(0,0,0,0.3)';
  g.beginPath(); g.ellipse(64, 112, 58, 8, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INK_DARK;
  g.lineWidth = 5;
  const shape = (pts: [number, number][], fill: string) => {
    g.fillStyle = fill;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath(); g.fill(); g.stroke();
  };
  if (kind === 'sail' || kind === 'frigate') {
    shape([[10, 82], [118, 82], [102, 110], [26, 110]], RUST);
    const masts = kind === 'sail' ? [62] : [38, 82];
    for (const x of masts) {
      g.beginPath(); g.moveTo(x, 82); g.lineTo(x, 8); g.stroke();
      if (kind === 'sail') shape([[x + 5, 14], [x + 44, 72], [x + 5, 72]], INK_CSS);
      else { shape([[x - 18, 18], [x + 18, 18], [x + 22, 44], [x - 22, 44]], INK_CSS); shape([[x - 21, 48], [x + 21, 48], [x + 24, 76], [x - 24, 76]], INK_CSS); }
    }
    if (kind === 'sail') shape([[56, 24], [56, 72], [24, 72]], INK_CSS);
    else { g.fillStyle = INK_DARK; for (const x of [36, 56, 76, 96]) g.fillRect(x - 4, 90, 9, 8); }
    return;
  }
  const big = kind === 'battleship';
  shape([[4, 78], [124, 78], [110, 110], [18, 110]], kind === 'transport' ? RUST : INK_DARK);
  if (kind === 'transport') {
    shape([[20, 56], [70, 56], [70, 78], [20, 78]], INK_CSS);
    g.fillStyle = INK_DARK;
    for (const x of [28, 42, 56]) g.fillRect(x, 63, 8, 7);
    shape([[80, 34], [98, 34], [98, 78], [80, 78]], INK_CSS);
  } else {
    shape([[38, 54], [90, 54], [90, 78], [38, 78]], INK_CSS);
    for (const x of big ? [46, 68] : [58]) shape([[x, 24], [x + 14, 24], [x + 14, 54], [x, 54]], INK_CSS);
    // The guns, forward and aft
    g.lineWidth = big ? 9 : 6;
    g.beginPath(); g.moveTo(94, 72); g.lineTo(122, 60); g.moveTo(34, 72); g.lineTo(6, 60); g.stroke();
    if (big) { g.lineWidth = 5; g.beginPath(); g.moveTo(88, 54); g.lineTo(88, 8); g.stroke(); }
  }
}

function sprite(map: THREE.Texture, order: number): THREE.Sprite {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, depthWrite: false, transparent: true }));
  s.center.set(0.5, 0.08);
  s.renderOrder = order;
  return s;
}

export interface UnitView {
  units: readonly Unit[];
  /** Tiles of the cities (STORY-028). */
  cities: readonly number[];
  /** Tiles of the city-states in view (STORY-063). */
  natives: readonly number[];
  /** Size of the figures, smaller at the city level beside its buildings (STORY-069); 1 by default. */
  scale?: number;
  /** Camps of the nomads in view (STORY-066). */
  camps: readonly number[];
  /** Rival cities in view and whose they are (STORY-068). */
  rivals: readonly { tile: number; rival: number }[];
  selected: number | null;
  flag: number | null;
  site: number | null;
  /** The settler is on its way to the site: its path is drawn. */
  founding: boolean;
  /** Tiles with improvements, and what (STORY-033). */
  improvements: readonly (readonly [number, readonly ImprovementKind[]])[];
  /** Bandits on their way to a city (STORY-034). */
  bandits: readonly Bandit[];
  /** Cities' areas: the centre tile and the rings around it (STORY-039). */
  areas: readonly { centre: number; rings: number }[];
  /** The player's border at the province level, its tiles (STORY-093); empty elsewhere. */
  territory?: readonly number[];
  /** Distance between tile centres in world units, for sizes. */
  spacing: number;
}

export class UnitLayer {
  readonly group = new THREE.Group();
  private readonly radius: number;
  private readonly textures: Record<Figure, THREE.CanvasTexture>;
  private readonly figures: THREE.Sprite[] = [];
  private readonly cities: THREE.Sprite[] = [];
  private readonly natives: THREE.Sprite[] = [];
  private readonly camps: THREE.Sprite[] = [];
  private readonly rivals: THREE.Sprite[] = [];
  private readonly marks: THREE.Sprite[] = [];
  private readonly bandits: THREE.Sprite[] = [];
  private readonly rusty = new THREE.LineDashedMaterial({ color: new THREE.Color(RUST), depthTest: false });
  private readonly roads = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(INK_DARK), depthTest: false, side: THREE.DoubleSide }));
  private lastRoads = '';
  private readonly borders = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(ACCENT_LIGHT), depthTest: false, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  private lastBorders = '';
  /** The border's outline at the province level (STORY-093): wider, as its tiles are small on the screen. */
  private readonly territory = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(ACCENT), depthTest: false, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  private lastTerritory: readonly number[] | null = null;
  private readonly ring: THREE.Sprite;
  private readonly flag: THREE.Sprite;
  private readonly paths = new THREE.Group();
  private readonly site: THREE.LineLoop;
  private readonly dotted = new THREE.LineDashedMaterial({ color: INK, depthTest: false, transparent: true, opacity: 0.85 });
  private readonly dashed = new THREE.LineDashedMaterial({ color: new THREE.Color(ACCENT), depthTest: false });
  private lastPaths = '';
  /** The figures as 3D pieces instead of flat ones (STORY-131). */
  solid = false;
  readonly pieces = new PieceLayer();

  constructor(radius: number) {
    this.radius = radius;
    this.textures = {
      scout: figureTexture('scout'), settler: figureTexture('settler'), worker: figureTexture('worker'), caravan: figureTexture('caravan'), warrior: figureTexture('warrior'), phalanx: figureTexture('phalanx'), musketeer: figureTexture('musketeer'), knight: figureTexture('knight'), rifleman: figureTexture('rifleman'), cannon: figureTexture('cannon'), rail: figureTexture('rail'),
      ...(Object.fromEntries(SHIP_LIST.map(s => [s, figureTexture(s)])) as Record<Ship, THREE.CanvasTexture>),
      ...(Object.fromEntries(PLANE_LIST.map(s => [s, figureTexture(s)])) as Record<Plane, THREE.CanvasTexture>),
      mechinf: figureTexture('mechinf'), armor: figureTexture('armor'), artillery: figureTexture('artillery'),
      horseman: figureTexture('horseman'), swordsman: figureTexture('swordsman'), chariot: figureTexture('chariot'), catapult: figureTexture('catapult'),
      city: figureTexture('city'), native: figureTexture('native'), camp: figureTexture('camp'), rival0: figureTexture('rival0'), rival1: figureTexture('rival1'), rival2: figureTexture('rival2'), ring: figureTexture('ring'), flag: figureTexture('flag'),
      irrigation: figureTexture('irrigation'), mine: figureTexture('mine'), bandit: figureTexture('bandit'),
    };
    this.roads.renderOrder = 6;
    this.borders.renderOrder = 5;
    this.territory.renderOrder = 5;
    this.ring = sprite(this.textures.ring, 10);
    this.ring.center.set(0.5, 0.5);
    this.flag = sprite(this.textures.flag, 11);
    this.site = new THREE.LineLoop(new THREE.BufferGeometry(), this.dashed);
    this.site.renderOrder = 9;
    this.group.add(this.borders, this.territory, this.roads, this.paths, this.site, this.ring, this.flag, this.pieces.group);
  }

  /** World position of a tile centre, lifted a little. */
  /** Height of the ground at a tile where the city level has raised it (STORY-069), else none. */
  raise: ((tile: number) => number) | null = null;

  private at(tile: number, out = new THREE.Vector3()): THREE.Vector3 {
    return tileCenter(tile, out).multiplyScalar(this.radius * (1 + LIFT) + (this.raise?.(tile) ?? 0));
  }

  /** Place everything; figures on the far side of the globe (from cameraPos) are hidden. */
  update(view: UnitView, camera: THREE.Camera): void {
    const cameraPos = camera.position;
    const size = view.spacing * 0.8 * (view.scale ?? 1);
    const facing = (p: THREE.Vector3) => p.dot(cameraPos) > this.radius * this.radius;
    while (this.figures.length < view.units.length) {
      const s = sprite(this.textures.scout, 12);
      this.figures.push(s);
      this.group.add(s);
    }
    view.units.forEach((u, i) => {
      const s = this.figures[i];
      s.material.map = this.textures[u.kind];
      this.at(u.tile, s.position);
      s.scale.set(size, size, 1);
      // Those aboard are in their ship's figure (STORY-122)
      s.visible = u.aboard === undefined && facing(s.position);
    });
    // A settler that founded a city is gone: hide its figure
    for (let i = view.units.length; i < this.figures.length; i++) this.figures[i].visible = false;
    while (this.cities.length < view.cities.length) {
      const s = sprite(this.textures.city, 7);
      this.cities.push(s);
      this.group.add(s);
    }
    this.cities.forEach((s, i) => {
      s.visible = i < view.cities.length;
      if (!s.visible) return;
      this.at(view.cities[i], s.position);
      s.scale.set(size * 1.25, size * 1.25, 1);
      s.visible = facing(s.position);
    });
    while (this.natives.length < view.natives.length) {
      const s = sprite(this.textures.native, 7);
      this.natives.push(s);
      this.group.add(s);
    }
    this.natives.forEach((s, i) => {
      s.visible = i < view.natives.length;
      if (!s.visible) return;
      this.at(view.natives[i], s.position);
      s.scale.set(size * 1.25, size * 1.25, 1);
      s.visible = facing(s.position);
    });
    while (this.rivals.length < view.rivals.length) {
      const s = sprite(this.textures.rival0, 7);
      this.rivals.push(s);
      this.group.add(s);
    }
    this.rivals.forEach((s, i) => {
      s.visible = i < view.rivals.length;
      if (!s.visible) return;
      s.material.map = this.textures[`rival${view.rivals[i].rival}` as Figure];
      this.at(view.rivals[i].tile, s.position);
      s.scale.set(size * 1.25, size * 1.25, 1);
      s.visible = facing(s.position);
    });
    while (this.camps.length < view.camps.length) {
      const s = sprite(this.textures.camp, 7);
      this.camps.push(s);
      this.group.add(s);
    }
    this.camps.forEach((s, i) => {
      s.visible = i < view.camps.length;
      if (!s.visible) return;
      this.at(view.camps[i], s.position);
      s.scale.set(size * 1.1, size * 1.1, 1);
      s.visible = facing(s.position);
    });
    this.ring.visible = view.selected !== null;
    if (view.selected !== null) {
      this.at(view.units[view.selected].tile, this.ring.position);
      this.ring.scale.set(size * 0.9, size * 0.9, 1);
    }
    this.flag.visible = view.flag !== null;
    if (view.flag !== null) {
      this.at(view.flag, this.flag.position);
      this.flag.scale.set(size * 0.8, size * 0.8, 1);
    }
    while (this.bandits.length < view.bandits.length) {
      const s = sprite(this.textures.bandit, 12);
      this.bandits.push(s);
      this.group.add(s);
    }
    this.bandits.forEach((s, i) => {
      s.visible = i < view.bandits.length;
      if (!s.visible) return;
      this.at(view.bandits[i].tile, s.position);
      // Bandits on one tile stand side by side
      s.center.x = 0.5 + 0.4 * view.bandits.slice(0, i).filter(b => b.tile === view.bandits[i].tile).length;
      s.scale.set(size, size, 1);
      s.visible = facing(s.position);
    });
    this.updateBorders(view);
    this.updateImprovements(view, size, facing);
    this.updatePaths(view);
    this.updatePieces(view, camera);
  }

  /** Each flat figure in view gives its place to a solid one (STORY-131): the same drawing, place and size. */
  private updatePieces(view: UnitView, camera: THREE.Camera): void {
    this.pieces.group.visible = this.solid;
    if (!this.solid) return;
    camera.updateMatrixWorld();
    this.pieces.begin();
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const put = (s: THREE.Sprite, base: string | null, yaw = TURN) => {
      if (!s.visible) return;
      s.visible = false;
      this.pieces.put({ map: s.material.map as THREE.CanvasTexture, position: s.position, size: s.scale.x, right: 0.5 - s.center.x, rise: FEET - s.center.y, base, yaw }, camera);
    };
    this.figures.forEach((s, i) => {
      // A unit on its way is turned toward the side it goes to
      const next = view.units[i]?.path[0];
      const left = next !== undefined && this.at(next).sub(s.position).dot(right) < 0;
      put(s, ACCENT, left ? -TURN : TURN);
    });
    this.bandits.forEach(s => put(s, RUST));
    this.cities.forEach(s => put(s, ACCENT));
    this.natives.forEach(s => put(s, RUST));
    this.camps.forEach(s => put(s, RUST));
    this.rivals.forEach((s, i) => put(s, s.visible ? rivalCss(view.rivals[i].rival) : null));
    this.marks.forEach(s => put(s, null));
    put(this.flag, null);
    this.pieces.end();
  }

  /**
   * The edge between an area's tile and a tile outside it runs between two corners; a
   * corner is where three tiles meet, the normalised sum of their centres.
   */
  private updateBorders(view: UnitView): void {
    this.updateTerritory(view);
    const key = JSON.stringify([view.areas, view.spacing.toPrecision(3)]);
    if (key === this.lastBorders) return;
    this.lastBorders = key;
    this.borders.geometry.dispose();
    this.borders.geometry = new THREE.BufferGeometry();
    if (!view.areas.length) return;
    const origin = this.at(view.areas[0].centre);
    const pts: number[] = [];
    for (const area of view.areas) this.outline(new Set(tilesInRings(area.centre, area.rings)), view.spacing * 0.025, origin, pts);
    this.borders.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.borders.position.copy(origin);
  }

  /** Edges drawn of the border's outline, for the tests. */
  get territoryEdges(): number {
    return (this.territory.geometry.getAttribute('position')?.count ?? 0) / 6;
  }

  /** The outline of the player's border (STORY-093), built again only when it changes. */
  private updateTerritory(view: UnitView): void {
    // The game gives the same list until the border changes
    const tiles = view.territory ?? [];
    if (tiles === this.lastTerritory || (!tiles.length && !this.lastTerritory?.length)) return;
    this.lastTerritory = tiles;
    this.territory.geometry.dispose();
    this.territory.geometry = new THREE.BufferGeometry();
    if (!tiles.length) return;
    const origin = this.at(tiles[0]);
    const pts: number[] = [];
    this.outline(new Set(tiles), view.spacing * 0.09, origin, pts);
    this.territory.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.territory.position.copy(origin);
  }

  /** Quads along the edges between a set's tiles and the tiles outside it, half wide each side. */
  private outline(inside: ReadonlySet<number>, half: number, origin: THREE.Vector3, pts: number[]): void {
    const corner = (a: number, b: number, c: number) =>
      tileCenter(a).add(tileCenter(b)).add(tileCenter(c)).normalize().multiplyScalar(this.radius * (1 + 2e-6)).sub(origin);
    for (const t of inside) {
      const around = neighbors(t);
      for (const n of around) {
        if (inside.has(n)) continue;
        const common = neighbors(n).filter(m => around.includes(m));
        if (common.length !== 2) continue;
        const p = corner(t, n, common[0]);
        const q = corner(t, n, common[1]);
        const side = q.clone().sub(p).cross(p.clone().add(origin)).normalize().multiplyScalar(half);
        const [p1, p2, q1, q2] = [p.clone().add(side), p.clone().sub(side), q.clone().add(side), q.clone().sub(side)];
        for (const v of [p1, p2, q1, q1, p2, q2]) pts.push(v.x, v.y, v.z);
      }
    }
  }

  /** Irrigation and mine marks at the lower right of their tiles, and the road ribbons. */
  private updateImprovements(view: UnitView, size: number, facing: (p: THREE.Vector3) => boolean): void {
    const marked = view.improvements.flatMap(([tile, kinds]) => kinds.filter(k => k !== 'road').map(k => [tile, k] as const));
    while (this.marks.length < marked.length) {
      const s = sprite(this.textures.irrigation, 7);
      s.center.set(-0.25, 1.1);
      this.marks.push(s);
      this.group.add(s);
    }
    this.marks.forEach((s, i) => {
      s.visible = i < marked.length;
      if (!s.visible) return;
      s.material.map = this.textures[marked[i][1] as Figure];
      this.at(marked[i][0], s.position);
      s.scale.set(size * 0.42, size * 0.42, 1);
      s.visible = facing(s.position);
    });
    const roads = view.improvements.filter(([, kinds]) => kinds.includes('road')).map(([tile]) => tile);
    const key = JSON.stringify([roads, view.cities, view.spacing.toPrecision(3)]);
    if (key === this.lastRoads) return;
    this.lastRoads = key;
    this.roads.geometry.dispose();
    this.roads.geometry = new THREE.BufferGeometry();
    if (!roads.length) return;
    // A road joins its neighbours with roads or cities; alone, it heads toward the nearest city
    const linked = new Set([...roads, ...view.cities]);
    const segments: [number, number, number][] = [];
    for (const t of roads) {
      const near = neighbors(t);
      const ends = near.filter(n => linked.has(n) && (view.cities.includes(n) || n > t));
      for (const n of ends) segments.push([t, n, 1]);
      if (near.some(n => linked.has(n)) || !view.cities.length) continue;
      const toward = (n: number) => Math.min(...view.cities.map(c => tileCenter(c).angleTo(tileCenter(n))));
      segments.push([t, near.reduce((a, b) => (toward(b) < toward(a) ? b : a)), 0.5]);
    }
    const origin = this.at(roads[0]);
    const half = view.spacing * 0.035;
    const pts: number[] = [];
    for (const [a, b, part] of segments) {
      const p = this.at(a).sub(origin);
      const q = this.at(b).sub(origin).sub(p).multiplyScalar(part).add(p);
      const side = q.clone().sub(p).cross(this.at(a)).normalize().multiplyScalar(half);
      const [p1, p2, q1, q2] = [p.clone().add(side), p.clone().sub(side), q.clone().add(side), q.clone().sub(side)];
      for (const v of [p1, p2, q1, q1, p2, q2]) pts.push(v.x, v.y, v.z);
    }
    this.roads.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.roads.position.copy(origin);
  }

  /** Rebuild the path lines when they change (paths change once a day at most). */
  private updatePaths(view: UnitView): void {
    const key = JSON.stringify([view.units.map(u => [u.tile, u.kind === 'settler' && u.task === 'found' && !view.founding ? [] : u.path]), view.bandits.map(b => [b.tile, b.path]), view.site, view.spacing.toPrecision(3)]);
    if (key === this.lastPaths) return;
    this.lastPaths = key;
    for (const child of [...this.paths.children]) {
      this.paths.remove(child);
      (child as THREE.Line).geometry.dispose();
    }
    const unitScale = view.spacing;
    this.dotted.dashSize = unitScale * 0.06;
    this.dotted.gapSize = unitScale * 0.1;
    this.rusty.dashSize = unitScale * 0.16;
    this.rusty.gapSize = unitScale * 0.08;
    this.dashed.dashSize = unitScale * 0.2;
    this.dashed.gapSize = unitScale * 0.12;
    const active = view.units.find(u => u.kind === 'settler' && u.task === 'found');
    for (const u of view.units) {
      const founder = u.kind === 'settler' && u.task === 'found';
      if (founder && u !== active) continue;
      const tiles = founder ? (view.founding ? [u.tile, ...u.path] : view.site !== null && view.site !== u.tile ? [u.tile, view.site] : []) : [u.tile, ...u.path];
      if (tiles.length < 2) continue;
      this.paths.add(this.line(tiles, founder ? this.dashed : this.dotted));
    }
    // A band walks one way: draw the first bandit's
    const lead = view.bandits[0];
    if (lead?.path.length) this.paths.add(this.line([lead.tile, ...lead.path], this.rusty));
    // The city site: a dashed circle in the tangent plane
    this.site.visible = view.site !== null;
    if (view.site !== null) {
      const centre = this.at(view.site);
      const n = centre.clone().normalize();
      const e1 = new THREE.Vector3(0, 1, 0).cross(n).normalize();
      const e2 = n.clone().cross(e1);
      const r = view.spacing * 0.45;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k < 40; k++) {
        const a = (k / 40) * Math.PI * 2;
        pts.push(e1.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(e2, Math.sin(a) * r));
      }
      this.site.geometry.dispose();
      this.site.geometry = new THREE.BufferGeometry().setFromPoints(pts);
      this.site.position.copy(centre);
      this.site.computeLineDistances();
    }
  }

  /** A line through tile centres, relative to its first point. */
  private line(tiles: number[], material: THREE.LineDashedMaterial): THREE.Line {
    const origin = this.at(tiles[0]);
    const pts = tiles.map(t => this.at(t).sub(origin));
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), material);
    line.position.copy(origin);
    line.computeLineDistances();
    line.renderOrder = 8;
    return line;
  }

  /**
   * The unit whose figure is nearest to a screen point within maxPx, or null. A figure
   * stands on its tile and rises toward the top of the screen, so the distance is to the
   * segment from its feet to its head.
   */
  pick(units: readonly Unit[], camera: THREE.Camera, x: number, y: number, width: number, height: number, maxPx: number, spacing: number): number | null {
    let best: number | null = null;
    let bestD = maxPx;
    const feet = new THREE.Vector3();
    const head = new THREE.Vector3();
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const toScreen = (v: THREE.Vector3) => [((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height];
    units.forEach((u, i) => {
      if (u.aboard !== undefined) return;
      this.at(u.tile, feet);
      head.copy(feet).addScaledVector(up, spacing * 0.8 * 0.85);
      feet.project(camera);
      head.project(camera);
      if (feet.z > 1) return;
      const [fx, fy] = toScreen(feet);
      const [hx, hy] = toScreen(head);
      const len2 = (hx - fx) ** 2 + (hy - fy) ** 2;
      const t = len2 > 0 ? Math.min(1, Math.max(0, ((x - fx) * (hx - fx) + (y - fy) * (hy - fy)) / len2)) : 0;
      const d = Math.hypot(fx + t * (hx - fx) - x, fy + t * (hy - fy) - y);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }
}
