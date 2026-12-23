/**
 * planes.ts — the modern age's aircraft (STORY-123). Freeciv civ1 units.ruleset (commit 731ae24):
 * Fighter 60 shields, attack 4, defense 2, Flight; Bomber 120, attack 12, defense 1, fuel 2 and 8
 * tiles a day, Advanced Flight; bombers pass the walls (effects.ruleset).
 *
 * Own (Sami 2026-12-23): a plane's place is a city, and it does not walk. A bomber strikes a
 * city at most 8 tiles from its own, one fight against a defender, and is back the day after, so
 * it strikes every second day. The Kenraali sends it, as the army and the warships (Sami
 * 2026-10-19: attacks come only from the advisors). A fighter meets the bombers that come to its
 * city: it fires first, by its attack against the bomber's defense. A bomber takes no city.
 */
export type Plane = 'fighter' | 'bomber';
export interface PlaneRule { name: string; cost: number; attack: number; defense: number }
export const PLANES: Record<Plane, PlaneRule> = {
  fighter: { name: 'Hävittäjä', cost: 60, attack: 4, defense: 2 },
  bomber: { name: 'Pommikone', cost: 120, attack: 12, defense: 1 },
};
export const PLANE_LIST = Object.keys(PLANES) as Plane[];
export const isPlane = (kind: string): kind is Plane => Object.hasOwn(PLANES, kind);
/** How far a bomber strikes, in tiles from its city. */
export const BOMBER_RANGE = 8;
/** `wait` after a strike: the day back, so that it strikes every second day. */
export const BOMBER_REST = 2;
/** Bombers the Kenraali keeps (own). */
export const MAX_BOMBERS = 2;
/** The chance that a fighter shoots down a bomber. */
export const INTERCEPT = PLANES.fighter.attack / (PLANES.fighter.attack + PLANES.bomber.defense);

export type AirEvent = 'shot' | 'won' | 'lost';
/**
 * A bomber over a city: the fighters there one by one, then its strike at a defender with
 * `wins`. A fighter that misses falls: `fell` counts them. `roll(k)` is the k-th fight's.
 */
export function airRaid(fighters: number, defenders: number, wins: number, roll: (k: number) => number): { fell: number; result: AirEvent | null } {
  let fell = 0;
  for (; fell < fighters; fell++) if (roll(fell) < INTERCEPT) return { fell, result: 'shot' };
  if (!defenders) return { fell, result: null };
  return { fell, result: roll(fell) < wins ? 'won' : 'lost' };
}
