/**
 * realWar.ts — the nuclear war between the realms on the map (STORY-133, PLAN-115).
 *
 * The trial's rules (nuclear.ts, STORY-126) with the game's own cities. Everything here is own:
 *
 *   Seats      the five stay: the living rivals first, the player last, and an empty seat is a
 *              leader fallen from the start, so the rules' tables and draws do not change
 *   Cities     each realm's five biggest, the capital first; a missing one is empty
 *   People     PEOPLE millions for each citizen; after a round the city's size is its people
 *              divided by PEOPLE, rounded up, and a city with none is destroyed
 *   Shields    a full defence in the player's stock for each city with an Ohjuskilpi (SDI Defense)
 *
 * A war is saved as its start and the player's orders (rule 8): played again they give the same
 * war (rule 7), so nothing of its inner state is read from a save.
 */
import { choose, PERSONAS, personaOf, PLAYER_PERSONA } from './leaders';
import { CITIES, LEADERS, newWar, play, PLAYER, type Order, type Profile, type War, type WarEvent } from './nuclear';

/** Millions of people for each citizen. */
export const PEOPLE = 4;
/** Days from a war's end to the next at the earliest (Sami 2026-12-23). */
export const WAR_PAUSE = 50;

/** A realm at the start: the player's (`rival` null) or a rival's by its id. */
export interface WarSeat {
  rival: number | null;
  /** Full defences from the shields. */
  shields: number;
  cities: { tile: number; name: string; people: number }[];
}

/** What a war is made of: its seed, the realms as they were, and the player's orders since. */
export interface RealWarSave { seed: number; seats: WarSeat[]; orders: Order[] }

export interface RealWar {
  start: Omit<RealWarSave, 'orders'>;
  war: War;
}

/** The leader of each rival, the same all through a game: drawn from the seed, none twice. */
export function realmLeaders(seed: number, rivals: number): string[] {
  const taken: string[] = [];
  for (let k = 0; k < rivals; k++) taken.push(choose(PERSONAS.filter(p => !taken.includes(p.id)), seed, 'realm', k).id);
  return taken;
}

/** A realm's cities in the war: its five biggest, the capital first. */
export function warCities(cities: readonly { tile: number; name: string; size: number; capital: boolean }[]): WarSeat['cities'] {
  return [...cities].sort((a, b) => b.size - a.size || a.tile - b.tile).slice(0, CITIES)
    .sort((a, b) => Number(b.capital) - Number(a.capital))
    .map(c => ({ tile: c.tile, name: c.name, people: c.size * PEOPLE }));
}

/** The size a city is left with; 0 is a city destroyed. */
export const sizeOf = (people: number) => Math.ceil(people / PEOPLE);

/** The seat of a realm in the war's order of play. */
export const seatIndex = (seats: readonly WarSeat[], at: number) => (seats[at].rival === null ? PLAYER : at);

/** Starts a war of these realms: the rivals in their order, the player's realm last. */
export function startWar(gameSeed: number, seed: number, seats: WarSeat[]): RealWar {
  const leaders = realmLeaders(gameSeed, 1 + Math.max(0, ...seats.map(s => s.rival ?? 0)));
  const at: (WarSeat | null)[] = Array.from({ length: LEADERS }, () => null);
  seats.forEach((s, i) => { at[seatIndex(seats, i)] = s; });
  // An empty seat's leader is one nobody plays, so that no face is there twice
  const spare = PERSONAS.map(p => p.id).filter(id => !leaders.includes(id));
  const personas = at.map((s, i) => (i === PLAYER ? PLAYER_PERSONA.id : s ? leaders[s.rival!] : spare[i]));
  const war = newWar(seed, personas, personas.map((id): Profile => personaOf(id).profile),
    at.map(s => Array.from({ length: CITIES }, (_, c) => {
      const city = s?.cities[c];
      return city ? { state: city.tile, name: city.name, people: city.people } : { state: -1, name: '', people: 0 };
    })));
  for (const s of seats) if (s.rival === null) war.leaders[PLAYER].defenses[1] += s.shields;
  return { start: { seed, seats }, war };
}

/** One order; the round's events, or null when it is not allowed. */
export const order = (w: RealWar, o: Order): WarEvent[] | null => play(w.war, o);

export const saveWar = (w: RealWar): RealWarSave => ({
  seed: w.start.seed,
  seats: w.start.seats.map(s => ({ ...s, cities: s.cities.map(c => ({ ...c })) })),
  orders: w.war.orders.map(o => ({ ...o })),
});

/** The war of a save, its orders played again; null when an order would not have been allowed or the war is over. */
export function resumeWar(gameSeed: number, s: RealWarSave): RealWar | null {
  const w = startWar(gameSeed, s.seed, s.seats);
  for (const o of s.orders) if (!order(w, o)) return null;
  return w.war.winner === null ? w : null;
}
