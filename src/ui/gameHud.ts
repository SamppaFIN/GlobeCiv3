/**
 * gameHud.ts — the city-area HUD (Claude Design handoff, view 2b).
 *
 * Top: pause / play, speed 1× / 2× / 4×, "Päivä N" with the speed, and the province's
 * mapping meter with a tick at the unlock share. Bottom: the selected unit's name and
 * status; a scout's mode and the flag tool, or a settler's task. The list button opens the
 * cities and units (STORY-042); a settler's task (found cities or improve
 * land, STORY-033) and the city site actions.
 */
import { SPEEDS, type Speed } from '../game/clock';
import { MODE_NAMES, TASK_NAMES, type Mode, type SettlerTask, type UnitKind } from '../game/units';
import type { Person } from '../game/persons';
import { describeBonus } from '../game/bonuses';
import { ownHandSvg, portraitSvg } from './portraits';

// Phosphor icons (MIT): play, pause, flag
const PLAY = '<svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z"/></svg>';
export const PAUSE = '<svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M200,32H160a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm0,176H160V48h40ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Zm0,176H56V48H96Z"/></svg>';
const FLAG = '<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M34.76,42A8,8,0,0,0,32,48V216a8,8,0,0,0,16,0V171.77c26.79-21.16,49.87-9.75,76.45,3.41,16.4,8.11,34.06,16.85,53,16.85,13.93,0,28.54-4.75,43.82-18a8,8,0,0,0,2.76-6V48A8,8,0,0,0,210.76,42c-28,24.22-51.72,12.48-79.21-1.13C103.07,26.76,70.78,10.79,34.76,42ZM208,164.25c-26.79,21.16-49.87,9.74-76.45-3.41-25-12.38-52.35-25.92-83.55-5.34V51.79c26.79-21.16,49.87-9.75,76.45,3.4,25,12.38,52.35,25.91,83.55,5.35Z"/></svg>';

// A four-pointed spark (own icon) for the waiting discoveries
const SPARK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2 C13 8 16 11 22 12 C16 13 13 16 12 22 C11 16 8 13 2 12 C8 11 11 8 12 2 Z"/></svg>';

// A list (own icon) for the list of cities and units (STORY-042)
const LIST = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 6 H20 M9 12 H20 M9 18 H20"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/></svg>';

// A small tree of three advances (own icon) for the science tree (STORY-109)
const TREE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="5" cy="6" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="12" r="2.4"/><path d="M7.2 6 C12 6 12 12 16.6 12 M7.2 18 C12 18 12 12 16.6 12"/></svg>';

// A bust (own icon) for the advisor of the level (STORY-049)

/** One of a level's advisors in the HUD (STORY-105). */
export interface AdvisorButton {
  id: string;
  /** The role: "Kasvattaja", or "Oma ohjaus" for the player's own hand. */
  role: string;
  /** This era's person in the role; null for the own hand. */
  person: Person | null;
  does: string;
  chosen: boolean;
  /** The button's words while not chosen, in place of "Vaihda neuvonantajaksi …": the reins for a visit (STORY-014). */
  act?: string;
}

export interface GameHudState {
  day: number;
  speed: Speed;
  paused: boolean;
  /** Mapped share of the region the meter shows (0–1), its name and the share that unlocks it (null: nothing more opens by mapping). */
  mapped: number;
  meterName: string;
  unlockAt: number | null;
  /** The meter's own value text and label, when it counts something other than mapping (STORY-016). */
  meterText?: { value: string; label: string };
  /** View level: the unit panel shows at the city-area level (3) only. */
  level: number;
  /** The map's figures are 3D pieces (STORY-131). */
  solid: boolean;
  /** 'waiting': a settler without the site actions (behind the one choosing a site, or improving land). */
  unit: { name: string; status: string; kind: UnitKind | 'waiting'; mode: Mode; task: SettlerTask | null; wonder?: string | null; ship?: ShipView | null } | null;
  /** The flag tool is waiting for a tap on the map. */
  flagTool: boolean;
  /** The first city's name: the city button opens the city cards (STORY-028). */
  city: string | null;
  /** No advance is being researched though one could be (STORY-040). */
  /** The science pill (STORY-052): what is researched and how far, or "Valitse tutkimus"; null without a city. */
  research: { text: string; choose: boolean } | null;
  /** The current goal and its reward, or null when all are done (STORY-041). */
  goal: { text: string; reward: number } | null;
  /** The advisor of the level in view, or null where the level has none (STORY-049). */
  advisor: string | null;
  /** The level's advisor buttons (STORY-105): the three faces and the own hand; empty for none. */
  advisors: AdvisorButton[];
  /** The player's own hand (STORY-096): main.ts leaves out the unit and the research otherwise. */
  own: boolean;
  /** The list button: with the own hand, and at the province and state levels (STORY-115). */
  list: boolean;
  /** The science tree's button (STORY-109): there is a city, so there is science. */
  science: boolean;
}

/** A ship's order as the HUD shows it (STORY-122). */
export interface ShipView { carries: number; choosing: boolean; taken: number; units: { id: number; name: string; chosen: boolean }[] }

export interface GameHudHandlers {
  togglePause(): void;
  setSpeed(speed: Speed): void;
  setMode(mode: Mode): void;
  setTask(task: SettlerTask): void;
  /** Send the caravan to the nearest wonder being built (STORY-121). */
  helpWonder(): void;
  /** A ship's order (STORY-122): start or end choosing it, take a unit along or leave it, and explore or wait. */
  toggleVoyage(): void;
  /** The map's figures flat or as 3D pieces (STORY-131). */
  togglePieces(): void;
  toggleBoard(unit: number): void;
  exploreShip(): void;
  toggleFlagTool(): void;
  found(): void;
  nextSite(): void;
  /** Select the next unit and bring it into view. */
  nextUnit(): void;
  /** Open the list of cities and units (STORY-042). */
  openList(): void;
  /** Open the advisor of the level in view (STORY-049). */
  openAdvisor(): void;
  /** Choose another advisor of the level in view by its face (STORY-105). */
  chooseAdvisor(id: string): void;
  /** Open the science card. */
  openResearch(): void;
  /** Open the science tree (STORY-109). */
  openScience(): void;
  /** Tell how to reach the current goal. */
  goalHint(): void;
}

export function createGameHud(root: HTMLElement, on: GameHudHandlers): { update(state: GameHudState): void; element: HTMLElement } {
  const el = document.createElement('div');
  el.className = 'game-hud';
  el.innerHTML = `
    <section class="hud-panel hud-top" aria-label="Aika ja kartoitus">
      <div class="hud-row">
        <button class="btn btn-secondary hud-icon hud-pause" type="button"></button>
        <div class="seg hud-speed" role="radiogroup" aria-label="Nopeus">
          ${SPEEDS.map(s => `<label class="seg-opt"><input type="radio" name="hud-speed" value="${s}">${s}×</label>`).join('')}
        </div>
        <button class="btn btn-secondary hud-icon hud-city" type="button" aria-label="Luettelo: kaupungit, yksiköt, talous ja diplomatia">${LIST}</button>
        <button class="btn btn-secondary hud-icon hud-science" type="button" aria-label="Tiedepuu" title="Tiedepuu" hidden>${TREE}</button>
        <div class="hud-advisors" role="group" aria-label="Neuvonantajat" hidden></div>
        <div class="hud-spacer"></div>
        <div class="hud-day"><span class="hud-day-n"></span><span class="hud-day-label"></span></div>
      </div>
      <div class="hud-row hud-meter-row">
        <span class="hud-meter-name">Lääni</span>
        <div class="hud-meter" role="meter" aria-label="Läänistä kartoitettu" aria-valuemin="0" aria-valuemax="100"><div class="hud-meter-fill"></div><div class="hud-meter-tick"></div></div>
        <span class="hud-meter-value"></span>
      </div>
      <button class="hud-goal" type="button" hidden></button>
      <button class="hud-pieces" type="button" aria-label="3D-pelimerkit" aria-pressed="false"><span>2D</span><span>3D</span></button>
    </section>
    <section class="hud-panel hud-bottom" aria-label="Valittu yksikkö">
      <div class="hud-pills">
        <button class="btn btn-primary hud-pill hud-research" type="button" hidden>${SPARK}<span class="hud-research-text">Valitse tutkimus</span></button>
      </div>
      <button class="hud-unit" type="button" aria-label="Seuraava yksikkö"><span class="hud-unit-name"></span><span class="hud-unit-status"></span></button>
      <div class="hud-row hud-scout">
        <div class="seg hud-modes" role="radiogroup" aria-label="Moodi">
          ${(Object.keys(MODE_NAMES) as Mode[]).map(m => `<label class="seg-opt"><input type="radio" name="hud-mode" value="${m}">${MODE_NAMES[m]}</label>`).join('')}
        </div>
        <button class="btn btn-primary hud-icon hud-flag" type="button" aria-label="Lippu: aseta tutkimuskohde">${FLAG}</button>
      </div>
      <div class="hud-row hud-task">
        <div class="seg hud-tasks" role="radiogroup" aria-label="Tehtävä">
          ${(Object.keys(TASK_NAMES) as SettlerTask[]).map(t => `<label class="seg-opt"><input type="radio" name="hud-task" value="${t}">${TASK_NAMES[t]}</label>`).join('')}
        </div>
      </div>
      <div class="hud-row hud-caravan">
        <button class="btn btn-primary hud-help" type="button">Vie ihmeeseen</button>
      </div>
      <div class="hud-row hud-ship">
        <button class="btn btn-primary hud-voyage" type="button" aria-pressed="false">Lähetä matkaan</button>
        <button class="btn btn-secondary hud-explore" type="button" aria-pressed="false">Tutki merta</button>
      </div>
      <div class="hud-voyage-plan" hidden>
        <p class="hud-voyage-hint" role="status"></p>
        <div class="hud-board" role="group" aria-label="Kyytiin"></div>
      </div>
      <div class="hud-row hud-settler">
        <button class="btn btn-primary hud-found" type="button">Perusta kaupunki tähän</button>
        <button class="btn btn-secondary hud-next-site" type="button">Vaihda paikka</button>
      </div>
    </section>`;
  root.appendChild(el);
  const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
  const pause = q<HTMLButtonElement>('.hud-pause');
  pause.addEventListener('click', on.togglePause);
  // Also on click: tapping the speed already chosen fires no change, but should go on after a pause
  el.querySelectorAll<HTMLInputElement>('input[name="hud-speed"]').forEach(i => {
    i.addEventListener('change', () => on.setSpeed(Number(i.value) as Speed));
    i.addEventListener('click', () => on.setSpeed(Number(i.value) as Speed));
  });
  el.querySelectorAll<HTMLInputElement>('input[name="hud-mode"]').forEach(i => i.addEventListener('change', () => on.setMode(i.value as Mode)));
  el.querySelectorAll<HTMLInputElement>('input[name="hud-task"]').forEach(i => i.addEventListener('change', () => on.setTask(i.value as SettlerTask)));
  q<HTMLButtonElement>('.hud-flag').addEventListener('click', on.toggleFlagTool);
  q<HTMLButtonElement>('.hud-found').addEventListener('click', on.found);
  q<HTMLButtonElement>('.hud-help').addEventListener('click', on.helpWonder);
  q<HTMLButtonElement>('.hud-pieces').addEventListener('click', on.togglePieces);
  q<HTMLButtonElement>('.hud-voyage').addEventListener('click', on.toggleVoyage);
  q<HTMLButtonElement>('.hud-explore').addEventListener('click', on.exploreShip);
  q<HTMLButtonElement>('.hud-next-site').addEventListener('click', on.nextSite);
  q<HTMLButtonElement>('.hud-unit').addEventListener('click', on.nextUnit);
  q<HTMLButtonElement>('.hud-city').addEventListener('click', on.openList);
  q<HTMLButtonElement>('.hud-science').addEventListener('click', on.openScience);
  // The level's advisors by their faces (STORY-105): the chosen one opens the card, another is chosen.
  // A phone shows only the chosen one, and the card holds the others (hud.css).
  const advisors = q<HTMLElement>('.hud-advisors');
  let advisorsKey = '';
  const drawAdvisors = (list: AdvisorButton[]) => {
    const key = list.map(a => `${a.id}:${a.person?.id ?? ''}:${a.chosen}:${a.role}`).join(',');
    if (key === advisorsKey) return;
    advisorsKey = key;
    advisors.replaceChildren();
    for (const a of list) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `hud-advisor-face${a.chosen ? ' hud-advisor' : ''}${a.id === 'none' ? ' hud-advisor-own' : ''}`;
      // Our own drawing from constants (portraits.ts); the names go into the label as text
      b.innerHTML = a.person ? portraitSvg(a.person, 40) : ownHandSvg(40);
      // The person and what they add while chosen (STORY-107)
      const who = a.person ? `, ${a.person.name} ${a.person.title}: ${describeBonus(a.person.level, a.person.bonus)}` : '';
      b.setAttribute('aria-label', a.chosen ? `Neuvonantaja: ${a.role}${who}` : a.act ?? `Vaihda neuvonantajaksi ${a.role}${who}`);
      b.setAttribute('aria-pressed', String(a.chosen));
      b.title = `${a.role}${who}: ${a.does}`;
      b.addEventListener('click', () => (a.chosen ? on.openAdvisor() : on.chooseAdvisor(a.id)));
      advisors.appendChild(b);
    }
  };
  q<HTMLButtonElement>('.hud-research').addEventListener('click', on.openResearch);
  q<HTMLButtonElement>('.hud-goal').addEventListener('click', on.goalHint);

  let last = '';
  return {
    element: el,
    update(s) {
      const pieces = q<HTMLButtonElement>('.hud-pieces');
      if (pieces.getAttribute('aria-pressed') !== String(s.solid)) pieces.setAttribute('aria-pressed', String(s.solid));
      const key = JSON.stringify(s);
      if (key === last) return;
      last = key;
      pause.innerHTML = s.paused ? PLAY : PAUSE;
      pause.setAttribute('aria-label', s.paused ? 'Jatka' : 'Tauko');
      el.querySelectorAll<HTMLInputElement>('input[name="hud-speed"]').forEach(i => { i.checked = Number(i.value) === s.speed; });
      q<HTMLElement>('.hud-day-n').textContent = `Päivä ${s.day}`;
      q<HTMLElement>('.hud-day-label').textContent = s.paused ? 'Tauolla' : `${s.speed}× nopeus`;
      const pct = Math.round(s.mapped * 100);
      q<HTMLElement>('.hud-meter-fill').style.width = `${Math.min(100, pct)}%`;
      const tick = q<HTMLElement>('.hud-meter-tick');
      tick.hidden = s.unlockAt === null;
      if (s.unlockAt !== null) tick.style.left = `${s.unlockAt * 100}%`;
      q<HTMLElement>('.hud-meter').setAttribute('aria-valuenow', String(pct));
      q<HTMLElement>('.hud-meter-value').textContent = s.meterText?.value ?? (s.unlockAt === null ? `${pct} %` : `${pct} / ${Math.round(s.unlockAt * 100)} %`);
      q<HTMLElement>('.hud-meter').setAttribute('aria-label', s.meterText?.label ?? `${{ Lääni: 'Läänistä', Valtio: 'Valtiosta' }[s.meterName] ?? s.meterName} kartoitettu`);
      q<HTMLElement>('.hud-meter-name').textContent = s.meterName;
      const goal = q<HTMLButtonElement>('.hud-goal');
      goal.hidden = !s.goal;
      if (s.goal) goal.innerHTML = `<span class="hud-goal-label">Tavoite</span><span class="hud-goal-text"></span><span class="hud-goal-reward">+${s.goal.reward} kultaa</span>`;
      if (s.goal) goal.querySelector('.hud-goal-text')!.textContent = s.goal.text;
      const research = q<HTMLButtonElement>('.hud-research');
      research.hidden = !s.research;
      if (s.research) {
        q<HTMLElement>('.hud-research-text').textContent = s.research.text;
        // Choosing calls for the accent; research under way is quieter
        research.classList.toggle('btn-primary', s.research.choose);
        research.classList.toggle('btn-secondary', !s.research.choose);
      }
      q<HTMLButtonElement>('.hud-city').hidden = !s.list;
      q<HTMLButtonElement>('.hud-science').hidden = !s.science;
      advisors.hidden = s.advisor === null || !s.advisors.length;
      drawAdvisors(s.advisor === null ? [] : s.advisors);
      const bottom = q<HTMLElement>('.hud-bottom');
      bottom.hidden = !s.unit || s.level !== 3;
      if (!s.unit) return;
      q<HTMLElement>('.hud-unit-name').textContent = s.unit.name;
      q<HTMLElement>('.hud-unit-status').textContent = s.unit.status;
      q<HTMLElement>('.hud-scout').hidden = s.unit.kind !== 'scout';
      q<HTMLElement>('.hud-task').hidden = s.unit.task === null;
      el.querySelectorAll<HTMLInputElement>('input[name="hud-task"]').forEach(i => { i.checked = i.value === s.unit!.task; });
      q<HTMLElement>('.hud-settler').hidden = s.unit.kind !== 'settler';
      // A caravan's button names the city whose wonder it goes to (STORY-121)
      q<HTMLElement>('.hud-caravan').hidden = s.unit.kind !== 'caravan' || !s.unit.wonder;
      q<HTMLElement>('.hud-help').textContent = s.unit.wonder ? `Vie ihmeeseen: ${s.unit.wonder}` : 'Vie ihmeeseen';
      // A ship's order (STORY-122): who comes along, then a tap on the map sends it
      const ship = s.unit.ship;
      q<HTMLElement>('.hud-ship').hidden = !ship;
      q<HTMLElement>('.hud-voyage-plan').hidden = !ship?.choosing;
      if (ship) {
        const voyage = q<HTMLButtonElement>('.hud-voyage');
        voyage.textContent = ship.choosing ? 'Peru' : 'Lähetä matkaan';
        voyage.setAttribute('aria-pressed', String(ship.choosing));
        const explore = q<HTMLButtonElement>('.hud-explore');
        explore.classList.toggle('hud-active', s.unit.mode === 'explore');
        explore.setAttribute('aria-pressed', String(s.unit.mode === 'explore'));
        q<HTMLElement>('.hud-voyage-hint').textContent = !ship.carries ? 'Napauta kartalta, minne laiva menee.'
          : `Kyytiin ${ship.taken}/${ship.carries}. Valitse yksiköt ja napauta kartalta määränpää.`;
        q<HTMLElement>('.hud-board').replaceChildren(...ship.units.map(u => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `btn btn-secondary hud-board-unit${u.chosen ? ' hud-active' : ''}`;
          b.textContent = u.name;
          b.disabled = !u.chosen && ship.taken >= ship.carries;
          b.setAttribute('aria-pressed', String(u.chosen));
          b.addEventListener('click', () => on.toggleBoard(u.id));
          return b;
        }));
      }
      el.querySelectorAll<HTMLInputElement>('input[name="hud-mode"]').forEach(i => { i.checked = i.value === s.unit!.mode; });
      q<HTMLElement>('.hud-flag').classList.toggle('hud-active', s.flagTool);
      q<HTMLElement>('.hud-flag').setAttribute('aria-pressed', String(s.flagTool));
    },
  };
}
