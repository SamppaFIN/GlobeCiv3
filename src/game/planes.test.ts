import { describe, expect, it } from 'vitest';
import { airRaid, BOMBER_RANGE, BOMBER_REST, INTERCEPT, isPlane, PLANES } from './planes';
import { ATTACK, attackWins, War, wallsStop, type WarWorld } from './war';
import { tilesInRings } from './pathfinding';
import type { Unit } from './units';

/** The aircraft's rules (STORY-123). */
const unit = (id: number, kind: Unit['kind'], tile: number): Unit =>
  ({ id, kind, name: `${kind} ${id}`, tile, mode: 'defend', path: [], wait: 0, carrying: false, gathered: 0, home: null, task: 'found', job: null });

describe('planes (STORY-123)', () => {
  it('have the cost, attack and defense of Freeciv civ1', () => {
    expect(PLANES).toMatchObject({ fighter: { cost: 60, attack: 4, defense: 2 }, bomber: { cost: 120, attack: 12, defense: 1 } });
    expect([isPlane('bomber'), isPlane('sail'), isPlane('toString')]).toEqual([true, false, false]);
    expect(INTERCEPT).toBe(0.8);
  });

  it('a fighter fires first; one that misses falls, and the bomber goes on to a defender', () => {
    const rolls = (...r: number[]) => (k: number) => r[k];
    expect(airRaid(2, 3, 0.5, rolls(0.1))).toEqual({ fell: 0, result: 'shot' });
    expect(airRaid(2, 3, 0.5, rolls(0.9, 0.1))).toEqual({ fell: 1, result: 'shot' });
    expect(airRaid(1, 3, 0.5, rolls(0.9, 0.4))).toEqual({ fell: 1, result: 'won' });
    expect(airRaid(0, 3, 0.5, rolls(0.6))).toEqual({ fell: 0, result: 'lost' });
    // A city without defenders loses nothing: a bomber takes no city
    expect(airRaid(0, 0, 0.5, rolls())).toEqual({ fell: 0, result: null });
  });

  it('the walls stop neither the artillery nor a bomber', () => {
    expect(['cannon', 'armor', 'battleship', 'artillery', 'bomber'].map(wallsStop)).toEqual([true, true, true, false, false]);
    expect([ATTACK.armor, ATTACK.artillery]).toEqual([10, 12]);
  });

  it('a bomber strikes the target from 8 tiles already before the march, over the walls, and rests a day', () => {
    const target = 500_000;
    const rings = tilesInRings(target, BOMBER_RANGE + 1);
    const near = new Set(tilesInRings(target, BOMBER_RANGE));
    const inside = unit(1, 'bomber', [...near].at(-1)!);
    const outside = unit(2, 'bomber', rings.find(t => !near.has(t))!);
    const lost: Unit[] = [];
    // Between the odds over the walls and those against them
    const odds = (walls: boolean) => attackWins(12, 'grassland', walls, 6);
    const world: WarWorld = {
      defence: () => ({ full: 3, defense: 6, walls: true, terrain: 'grassland' }),
      path: () => null, roll: () => (odds(true) + odds(false)) / 2, lose: u => lost.push(u), take: () => 'taken',
    };
    const war = new War();
    war.setTarget(target);
    expect(war.bombard([inside, outside], world, 10)).toEqual(['won']);
    expect([inside.wait, outside.wait, war.left(target, 3, 10), lost]).toEqual([BOMBER_REST, 0, 2, []]);
    expect(war.bombard([inside], world, 11)).toEqual([]);
  });
});
