import { describe, expect, it } from 'vitest';
import { neighbors } from '../globe/hexTiles';
import { findPath } from './pathfinding';
import { cargoOf, CARRIERS, dockOf, isShip, SHIPS, shipsDay, WARSHIPS, type SeaWorld } from './ships';
import type { Unit } from './units';

/** Ships (STORY-122): Freeciv civ1's numbers, and a voyage on a small sea between two shores. */

// A line of tiles from A to B: A and the one after it are land, the last two too, the sea between
const A = 500_000;
let far = A;
for (let k = 0; k < 14; k++) far = neighbors(far)[0];
const LINE = [A, ...findPath(A, far, () => 1)!];
const LAND = new Set([...LINE.slice(0, 2), ...LINE.slice(-2)]);
const SEA = new Set(LINE.slice(2, -2));
const [PORT, SHORE] = [LINE[1], LINE.at(-2)!];
/** Nothing but the line exists: elsewhere is neither land nor sea. */
const world = (over: Partial<SeaWorld> = {}): SeaWorld => ({
  ocean: id => SEA.has(id), port: id => id === PORT, landing: id => LAND.has(id),
  sail: (a, b) => findPath(a, b, id => (SEA.has(id) || id === PORT ? 1 : Infinity)),
  walk: (a, b) => findPath(a, b, id => (LAND.has(id) ? 1 : Infinity)),
  reveal: () => {}, extraMove: 0, ...over,
});
const unit = (id: number, kind: Unit['kind'], tile: number): Unit =>
  ({ id, kind, name: `${kind} ${id}`, tile, mode: 'defend', path: [], wait: 0, carrying: false, gathered: 0, home: null, task: 'found', job: null });

describe('ships (STORY-122)', () => {
  it('have the cost, attack, defense, move and load of Freeciv civ1', () => {
    expect(Object.fromEntries(Object.entries(SHIPS).map(([k, s]) => [k, [s.cost, s.attack, s.defense, s.move, s.carries]]))).toEqual({
      sail: [40, 1, 1, 3, 3], frigate: [40, 2, 2, 3, 4], ironclad: [60, 4, 4, 4, 0], transport: [50, 0, 3, 4, 8], battleship: [160, 18, 12, 4, 0], cruiser: [80, 6, 6, 6, 0],
    });
    expect(CARRIERS.every(s => SHIPS[s].carries > 0) && WARSHIPS.every(s => SHIPS[s].carries === 0)).toBe(true);
    expect([isShip('sail'), isShip('settler'), isShip('toString')]).toEqual([true, false, false]);
  });

  it('fetch, sail and land: the days follow the move, and the cargo goes with the ship', () => {
    const ship = unit(1, 'sail', PORT);
    const settler = unit(2, 'settler', A);
    ship.voyage = { units: [2], from: PORT, to: SHORE };
    settler.path = [PORT];
    const units = [ship, settler];
    // The settler is not there yet: the ship waits
    expect(shipsDay(units, world())).toEqual([]);
    expect(settler.aboard).toBeUndefined();
    settler.tile = PORT;
    settler.path = [];
    expect(shipsDay(units, world()).map(e => e.kind)).toEqual(['sailed']);
    expect(cargoOf(units, ship)).toEqual([settler]);
    const sea = LINE.length - 4;
    let days = 0;
    while (ship.voyage && days < 50) {
      shipsDay(units, world());
      days++;
      if (ship.voyage) expect(settler.tile).toBe(ship.tile);
    }
    expect(days).toBe(Math.ceil(sea / 3));
    expect([settler.tile, settler.aboard, SEA.has(ship.tile)]).toEqual([SHORE, undefined, true]);
  });

  it('go a tile more a day with Magalhãesin matka', () => {
    const ship = unit(1, 'transport', PORT);
    ship.voyage = { units: [], from: null, to: SHORE };
    shipsDay([ship], world({ extraMove: 1 }));
    expect(ship.tile).toBe(LINE[1 + 5]);
  });

  it('leave behind one that cannot get to the shore, and end the voyage when nobody is left', () => {
    const ship = unit(1, 'sail', PORT);
    const lost = unit(2, 'warrior', SHORE);
    ship.voyage = { units: [2], from: PORT, to: SHORE };
    expect(shipsDay([ship, lost], world()).map(e => e.kind)).toEqual(['stopped']);
    expect(ship.voyage).toBeUndefined();
  });

  it('keep the cargo aboard when somebody else holds the whole shore', () => {
    const ship = unit(1, 'sail', LINE.at(-3)!);
    const settler = { ...unit(2, 'settler', ship.tile), aboard: 1 };
    ship.voyage = { units: [2], from: null, to: SHORE };
    const events = shipsDay([ship, settler], world({ landing: () => false }));
    expect(events.map(e => e.kind)).toEqual(['stopped']);
    expect([settler.aboard, settler.tile]).toEqual([1, ship.tile]);
  });

  it('dock in a port or on the sea beside the shore', () => {
    expect(dockOf(PORT, LINE[4], world())!.dock).toBe(PORT);
    expect(SEA.has(dockOf(SHORE, PORT, world())!.dock)).toBe(true);
    expect(dockOf(A, PORT, world({ port: () => false }))).toBeNull();
  });
});
