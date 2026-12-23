/**
 * ships.ts — ships that carry land units over the sea and fight from it (STORY-122; Sami
 * 2026-12-22: "oikeat laivat"). The ships are Freeciv civ1's (GPL, data/civ1/units.ruleset,
 * commit 731ae24): build_cost, attack, defense, move_rate and transport_cap of Sail, Frigate,
 * Ironclad, Transport and Battleship; a ship sees one ring, a transport and a battleship two
 * (vision_radius_sq 2 and 8). Every unit has 10 hit points and firepower 10, so one round
 * decides a fight, as for the others (war.ts).
 *
 * Own rules:
 *  - a ship goes its move_rate of tiles a day, where the other units go a tile a day
 *  - carrying is one order, a voyage: the ship fetches its units from a tile of the shore, sails
 *    to the shore of the target and puts them ashore there. The units walk to the tile of the
 *    shore themselves, and one that cannot get there is left out
 *  - a ship is built in, and may enter, a city of the player's by a sea of SEA_MIN tiles or more
 *  - a ship lost takes its cargo with it (as Freeciv's), except in a city, where they step ashore
 *  - no trireme: with Kartanteko the units go along the coast themselves (STORY-059)
 */
import { neighbors } from '../globe/hexTiles';
import { tilesInRings } from './pathfinding';
import type { Unit } from './units';

export type Ship = 'sail' | 'frigate' | 'ironclad' | 'transport' | 'battleship' | 'cruiser';
export interface ShipRule { name: string; cost: number; attack: number; defense: number; move: number; carries: number; sight: number }
export const SHIPS: Record<Ship, ShipRule> = {
  sail: { name: 'Purjelaiva', cost: 40, attack: 1, defense: 1, move: 3, carries: 3, sight: 1 },
  frigate: { name: 'Fregatti', cost: 40, attack: 2, defense: 2, move: 3, carries: 4, sight: 1 },
  ironclad: { name: 'Panssarilaiva', cost: 60, attack: 4, defense: 4, move: 4, carries: 0, sight: 1 },
  transport: { name: 'Kuljetuslaiva', cost: 50, attack: 0, defense: 3, move: 4, carries: 8, sight: 2 },
  battleship: { name: 'Taistelulaiva', cost: 160, attack: 18, defense: 12, move: 4, carries: 0, sight: 2 },
  // Freeciv civ1 Cruiser (STORY-123): 80, 6/6, 6 tiles, Combustion, in the Ironclad's place
  cruiser: { name: 'Risteilijä', cost: 80, attack: 6, defense: 6, move: 6, carries: 0, sight: 2 },
};
export const SHIP_LIST = Object.keys(SHIPS) as Ship[];
export const isShip = (kind: string): kind is Ship => Object.hasOwn(SHIPS, kind);
/** The ships that carry, and those that only fight; the best last. */
export const CARRIERS: readonly Ship[] = ['sail', 'frigate', 'transport'];
export const WARSHIPS: readonly Ship[] = ['ironclad', 'cruiser', 'battleship'];
/** The smallest sea a ship is built by (own): not a lake. */
export const SEA_MIN = 200;

/** A ship's order: the units it takes (none: it only sails), the shore it takes them from and where it goes. */
export interface Voyage { units: number[]; from: number | null; to: number }

/** What ships need to know about the world. */
export interface SeaWorld {
  ocean(id: number): boolean;
  /** A city of the player's a ship may enter. */
  port(id: number): boolean;
  /** Units may be put ashore here: land with nobody else's city or camp on it. */
  landing(id: number): boolean;
  /** A way over the sea; its first and last tile may be a port. */
  sail(from: number, to: number): number[] | null;
  /** A way by land for a unit. */
  walk(from: number, to: number): number[] | null;
  reveal(ids: number[]): void;
  /** Tiles more a day for every ship (Magalhãesin matka). */
  extraMove: number;
}

export type SeaEvent = { kind: 'sailed' | 'landed' | 'arrived' | 'stopped'; ship: Unit; units: Unit[]; tile: number };

/** The units a ship has aboard. */
export const cargoOf = (units: readonly Unit[], ship: Unit) => units.filter(u => u.aboard === ship.id);

/** Where a ship lies to take or land units at a tile: a port itself, else the sea next to it a way leads to. */
export function dockOf(tile: number, from: number, w: SeaWorld): { dock: number; path: number[] } | null {
  const docks = w.port(tile) || w.ocean(tile) ? [tile] : neighbors(tile).filter(w.ocean);
  let best: { dock: number; path: number[] } | null = null;
  for (const dock of docks) {
    if (dock === from) return { dock, path: [] };
    const path = w.sail(from, dock);
    // The docks of a tile lie side by side: the first way found is as good as any but for a step
    if (path) { best = { dock, path }; break; }
  }
  return best;
}

/** Whether a ship lies at a tile's dock: in the port, or on the sea next to it. */
const atDock = (ship: Unit, tile: number, w: SeaWorld) => ship.tile === tile || (!w.port(tile) && w.ocean(ship.tile) && neighbors(ship.tile).includes(tile));

/** A unit leaves its ship onto a tile of land. */
export function ashore(u: Unit, tile: number) {
  delete u.aboard;
  u.tile = tile;
  u.path = [];
  u.wait = 0;
}

/**
 * A day of the ships, after the units have walked: each goes on its voyage. The units board
 * when all that can come are at the shore, and are put ashore where the voyage ends.
 */
export function shipsDay(units: readonly Unit[], w: SeaWorld): SeaEvent[] {
  const events: SeaEvent[] = [];
  for (const ship of units) {
    const v = ship.voyage;
    if (!isShip(ship.kind) || !v) continue;
    const rule = SHIPS[ship.kind];
    v.units = v.units.filter(id => units.some(u => u.id === id));
    const party = units.filter(u => v.units.includes(u.id));
    const waiting = party.filter(u => u.aboard !== ship.id);
    // The party walks to the shore; one that no way leads there any more stays behind
    for (const u of waiting) {
      if (v.from === null || u.tile === v.from || u.path.at(-1) === v.from) continue;
      const path = w.walk(u.tile, v.from);
      if (path) u.path = path;
      else v.units.splice(v.units.indexOf(u.id), 1);
    }
    // Its whole party gone, the voyage is off: a ship sent alone has no shore to fetch from
    if (v.from !== null && !v.units.length) {
      stop(ship);
      events.push({ kind: 'stopped', ship, units: [], tile: ship.tile });
      continue;
    }
    const fetching = v.units.some(id => units.find(u => u.id === id)!.aboard !== ship.id);
    const goal = fetching ? v.from! : v.to;
    if (!atDock(ship, goal, w)) {
      if (!ship.path.length) ship.path = dockOf(goal, ship.tile, w)?.path ?? [];
      if (!ship.path.length) {
        stop(ship);
        events.push({ kind: 'stopped', ship, units: cargoOf(units, ship), tile: ship.tile });
        continue;
      }
      for (let k = rule.move + w.extraMove; k > 0 && ship.path.length; k--) {
        const next = ship.path[0];
        // A port lost to another since: the way is looked for anew tomorrow
        if (!w.ocean(next) && !w.port(next)) { ship.path = []; break; }
        ship.path.shift();
        ship.tile = next;
        w.reveal(tilesInRings(next, rule.sight));
      }
      for (const u of cargoOf(units, ship)) u.tile = ship.tile;
      if (!atDock(ship, goal, w)) continue;
    }
    ship.path = [];
    if (fetching) {
      const left = units.filter(u => v.units.includes(u.id) && u.aboard !== ship.id);
      if (left.some(u => u.tile !== v.from || u.wait > 0 || u.path.length)) continue;
      for (const u of left) {
        u.aboard = ship.id;
        u.tile = ship.tile;
        u.path = [];
        u.job = null;
      }
      events.push({ kind: 'sailed', ship, units: left, tile: ship.tile });
      continue;
    }
    const cargo = cargoOf(units, ship);
    if (cargo.length && !w.ocean(v.to)) {
      // Somebody else's city there since: the next tile of the shore, else the units stay aboard
      const shore = w.landing(v.to) || w.port(v.to) ? v.to : neighbors(ship.tile).find(n => !w.ocean(n) && w.landing(n));
      if (shore === undefined) {
        stop(ship);
        events.push({ kind: 'stopped', ship, units: cargo, tile: ship.tile });
        continue;
      }
      for (const u of cargo) ashore(u, shore);
      stop(ship);
      events.push({ kind: 'landed', ship, units: cargo, tile: shore });
      continue;
    }
    stop(ship);
    events.push({ kind: 'arrived', ship, units: cargo, tile: ship.tile });
  }
  return events;
}

/** A ship's order ends where it is. */
export function stop(ship: Unit) {
  delete ship.voyage;
  ship.path = [];
}
