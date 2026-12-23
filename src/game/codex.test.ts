import { describe, expect, it } from 'vitest';
import { ADVISOR_LEVELS } from './advisors';
import { GOODS } from './chains';
import { BUILDINGS } from './cities';
import { advanceEffects, advanceRef, buildRef, codexKeys, codexPage, eraRef, goodRef, personRef, resourceRef, UNIT_KINDS, type Page } from './codex';
import { ALL_PERSONS, ERAS, ROLES } from './persons';
import { ADVANCE_LIST, RESOURCE_KINDS } from './science';
import { RESOURCES } from './terrainTypes';
import type { Ref, Rich } from '../ui/richText';

const refs = (r: Rich): Ref[] => r.filter((s): s is Ref => typeof s !== 'string');
const allRefs = (p: Page) => [...refs(p.text), ...p.facts.flatMap(f => refs(f.value))];
const words = (r: Rich) => r.map(s => (typeof s === 'string' ? s : s.name)).join('');
const none = () => false;
const pageOf = (r: Ref) => ('page' in r ? r.page : undefined);

describe('Tietokirja (STORY-104)', () => {
  it('has a page with a text and facts for every building, unit kind, advance, resource, good, advisor and era', () => {
    const keys = [
      ...BUILDINGS.map(b => `building/${b}`), ...UNIT_KINDS.map(u => `unit/${u}`), ...ADVANCE_LIST.map(a => `advance/${a}`),
      ...RESOURCE_KINDS.map(k => `resource/${k}`), ...GOODS.map(g => `good/${g}`),
      ...ADVISOR_LEVELS.flatMap(l => ROLES[l].map(r => `advisor/${l}/${r}`)), ...ERAS.map(e => `era/${e}`),
    ];
    expect(codexKeys()).toEqual(['index', ...keys]);
    // Seven eras since STORY-120; three wonders, the caravan and six advances more since STORY-121; six buildings, two units and nine advances more since STORY-124
    expect(keys.length).toBe(51 + 25 + 67 + 11 + 7 + 15 + 7);
    for (const key of codexKeys()) {
      const p = codexPage(key)!;
      expect(p.key, key).toBe(key);
      expect(p.title.length, key).toBeGreaterThan(0);
      expect(words(p.text).length, key).toBeGreaterThan(10);
      expect(p.facts.length, key).toBeGreaterThan(0);
      for (const f of p.facts) expect(words(f.value).length, `${key} ${f.label}`).toBeGreaterThan(0);
    }
    expect(codexPage('building/nothing')).toBeNull();
    expect(codexPage('advisor/town/none')).toBeNull();
    expect(codexPage('')).toBeNull();
  });

  it('links every reference to a page that exists, whatever the people know', () => {
    for (const known of [undefined, none]) {
      for (const key of codexKeys()) {
        for (const r of allRefs(codexPage(key, known)!)) {
          if (r.ref === 'city' || r.ref === 'unit') throw new Error(`${key}: a living reference`);
          expect(r.page, `${key}: ${r.name}`).toBeDefined();
          expect(codexPage(r.page!, known), `${key} → ${r.page}`).not.toBeNull();
        }
      }
    }
    // The index reaches every page
    expect(new Set(allRefs(codexPage('index')!).map(r => (r as { page?: string }).page))).toEqual(new Set(codexKeys().slice(1)));
  });

  it('shows the numbers of the rules: costs, upkeep, needs, attack and defence, the chain and the bonuses', () => {
    const facts = (key: string) => Object.fromEntries(codexPage(key)!.facts.map(f => [f.label, words(f.value)]));
    expect(facts('building/granary')).toMatchObject({ Hinta: '60 tuotantoa', Ylläpito: '1 kulta päivässä', Vaatii: 'Keramiikka' });
    expect(facts('building/sawmill')).toMatchObject({ Hinta: '30 tuotantoa', Pääkaupungissa: '3 lankkua ja 2 kiveä', Käyttää: 'Tukit', Tuottaa: 'Lankut' });
    expect(facts('building/lumberjack')).toMatchObject({ Hinta: '2 lankkua', Tuottaa: 'Tukit' });
    expect(facts('building/stable')).toMatchObject({ Resurssi: 'Hevoset', Valmistuessa: 'Ratsumies' });
    expect(facts('unit/phalanx')).toMatchObject({ Hinta: '20 tuotantoa', Vaatii: 'Pronssityö', Puolustus: '2' });
    expect(facts('unit/catapult')).toMatchObject({ Hyökkäys: '6', Vaatii: 'Matematiikka' });
    expect(facts('unit/settler').Hinta).toBe('40 tuotantoa ja 1 asukas');
    // An advance tells each build it opens with its numbers (STORY-118)
    expect(facts('advance/bronze')).toMatchObject({ Vaatii: 'ei aiempia keksintöjä', Yksikkö: 'Falangi: Puolustaa kaupunkia, kaksi kertaa soturia vahvempi · 20 tuotantoa · puolustus 2', Ihme: 'Kolossi: Ihme: +1 kauppa jokaiseen kaupungin ruutuun, jossa on kauppaa · 200 tuotantoa · kerran pelissä', Johtaa: 'Rahatalous ja Rautatyö' });
    expect(facts('advance/writing').Rakennus).toBe('Kirjasto: Tieteeseen 50 % lisää, ylhäällä +1 päivässä · 80 tuotantoa · ylläpito 1 kulta päivässä');
    expect(facts('advance/currency').Resurssista).toBe('Kulta ja Jalokivet, tai kun jokin kilpailija tuntee keksinnön');
    expect(facts('resource/horses')).toMatchObject({ Maasto: 'tasanko', 'Tuotto ruudulla': '+2 tuotanto', 'Avaa tutkimuksen': 'Ratsastus ja Pyörä', Rakennus: 'Talli' });
    expect(facts('good/bread')).toMatchObject({ Tekijä: 'Leipomo', 'Raaka-aine': 'Jauhot', Ravinto: 'Yksi ruokkii asukkaan päiväksi (2 ruokaa)' });
    expect(words(codexPage('good/bread')!.text)).toBe('Ketju: Vilja → Jauhot → Leipä.');
    // A role's page lists its person of each of the seven eras (STORY-120)
    expect(facts('advisor/town/build')).toMatchObject({ Varhaisaika: 'Kustaa Kirvesmies: +1 tuotanto pääkaupungissa', 'Rauta-aika': 'Brita Rautanaula: +2 tuotanto pääkaupungissa', Atomiaika: 'Jukka Automaatiosuunnittelija: +4 tuotanto pääkaupungissa' });
    expect(Object.keys(facts('advisor/town/build'))).toHaveLength(7);
    expect(words(codexPage('era/iron')!.text)).toContain('Rautatyö');
    expect(facts('era/early').Neuvonantajat.split(', ').length).toBe(14);
  });

  it('names no source on its pages (Sami 2026-11-21)', () => {
    for (const key of codexKeys()) {
      const p = codexPage(key)!;
      const all = [p.kicker, p.title, words(p.text), ...p.facts.flatMap(f => [f.label, words(f.value)])].join(' ');
      expect(all, key).not.toMatch(/Freeciv|Freeserf|Unciv|ruleset|civ1|lähde:/i);
    }
  });

  it('keeps an unknown kind of resource secret, as the map does (STORY-072)', () => {
    const names = new Set(Object.values(RESOURCES).map(r => r.name));
    for (const key of codexKeys()) {
      const p = codexPage(key, none)!;
      for (const r of allRefs(p)) if (r.ref === 'resource') expect(names.has(r.name), `${key}: ${r.name}`).toBe(false);
      if (key.startsWith('resource/') || key.startsWith('building/')) expect([...names].some(n => words(p.text).startsWith(`${n} `)), key).toBe(false);
    }
    expect(codexPage('resource/horses', none)!.title).toBe('Tasangon resurssi');
    expect(codexPage('resource/horses', k => k === 'horses')!.title).toBe('Hevoset');
  });

  it('gives the game\'s texts their references: a building, a unit kind, an advance, a resource, a good, an era and a person', () => {
    expect(buildRef('granary')).toEqual({ ref: 'building', name: 'Viljavarasto', page: 'building/granary' });
    expect(buildRef('warrior')).toEqual({ ref: 'unittype', name: 'Soturi', page: 'unit/warrior' });
    expect(buildRef('coinage')).toEqual({ ref: 'building', name: 'Kultaa' });
    expect(pageOf(advanceRef('iron'))).toBe('advance/iron');
    expect(resourceRef('fish', false, true)).toEqual({ ref: 'resource', name: 'valtameren resurssi', page: 'resource/fish' });
    expect(goodRef('plank', 'lankkua')).toEqual({ ref: 'good', name: 'lankkua', page: 'good/plank' });
    expect(pageOf(eraRef('iron', 'rauta-aikaa'))).toBe('era/iron');
    for (const p of ALL_PERSONS) expect(codexPage(pageOf(personRef(p))!), p.id).not.toBeNull();
  });
});

describe('the eras in the Tietokirja (STORY-120)', () => {
  const facts = (key: string) => Object.fromEntries(codexPage(key)!.facts.map(f => [f.label, words(f.value)]));

  it('has a page for each of the seven eras: how it begins, its advances in the game and its fifteen persons as links', () => {
    expect(ERAS).toHaveLength(7);
    for (const e of ERAS) {
      const p = codexPage(`era/${e}`)!;
      const people = p.facts.find(f => f.label === 'Neuvonantajat')!;
      expect(refs(people.value).filter(r => r.ref === 'person'), e).toHaveLength(15);
    }
    expect(words(codexPage('era/early')!.text)).toMatch(/^Pelin alku\./);
    expect(words(codexPage('era/iron')!.text)).toMatch(/^Alkaa, kun kansa keksii Rautatyö\./);
    expect(facts('era/iron').Keksinnöt).toBe('Monarkia, Rakentaminen, Rautatyö, Matematiikka, Lukutaito, Kaupankäynti, Filosofia, Tähtitiede, Siltojenrakennus ja Tasavalta');
    // An era whose key is not in the game yet says so, and lists no advances
    expect(words(codexPage('era/medieval')!.text)).toMatch(/^Alkaa, kun kansa keksii Ruuti\./);
    expect(facts('era/medieval').Keksinnöt).toBe('Insinööritaito, Feodalismi, Uskonto, Yliopistolaitos, Pankkitoiminta, Lääketiede, Ritarilaitos, Keksiminen ja Ruuti');
    expect(words(codexPage('era/renaissance')!.text)).toMatch(/^Alkaa, kun kansa keksii Metallurgia\./);
    expect(words(codexPage('era/industrial')!.text)).toMatch(/^Alkaa, kun kansa keksii Teräs\./);
    expect(facts('era/renaissance').Keksinnöt).toBe('Demokratia, Merenkulku, Fysiikka, Magnetismi, Painovoimateoria, Kemia ja Metallurgia');
    // STORY-123: no era waits for its advances any more
    expect(words(codexPage('era/modern')!.text)).toMatch(/^Alkaa, kun kansa keksii Auto\./);
    expect(words(codexPage('era/atomic')!.text)).toMatch(/^Alkaa, kun kansa keksii Ydinfissio\./);
    expect(facts('era/atomic').Keksinnöt).toBe('Ydinfissio, Ydinvoima, Avaruuslento, Muovit, Robotiikka, Suprajohteet, Kierrätys, Geenitekniikka ja Fuusiovoima');
    // The index lists all seven
    expect(refs(codexPage('index')!.facts.find(f => f.label === 'Aikakaudet')!.value)).toHaveLength(7);
  });

  it('tells the middle ages with their numbers: what replaces what, and the building a building needs (STORY-124)', () => {
    expect(facts('building/university')).toMatchObject({ Hinta: '160 tuotantoa', Ylläpito: '3 kultaa päivässä', Vaatii: 'Yliopistolaitos ja Kirjasto' });
    expect(facts('unit/musketeer')).toMatchObject({ Hinta: '30 tuotantoa', Puolustus: '3', Korvaa: 'Soturi, Falangi, Miekkamies ja Ratsumies' });
    expect(facts('unit/chariot').Korvautuu).toBe('Ritari, jo rakennetut pysyvät');
    expect(facts('advance/gunpowder')).toMatchObject({ Korvaa: 'Soturi, Falangi, Miekkamies ja Ratsumies: niitä ei voi enää rakentaa, ja jo rakennetut pysyvät', Aikakausi: 'Keskiaika alkaa, ja neuvonantajiksi tulevat uudet henkilöt omine bonuksineen' });
    // The three that open only the next advances say where they lead (Sami 2026-12-21)
    expect(facts('advance/invention').Johtaa).toBe('Ruuti ja Höyryvoima');
    expect(facts('advance/engineering').Johtaa).toBe('Keksiminen ja Elektroniikka');
    expect(facts('advance/feudalism').Johtaa).toBe('Ritarilaitos');
    // A wonder does not grow obsolete: nothing tells a loss
    expect(Object.keys(facts('advance/religion'))).not.toContain('Menetät');
  });

  it('tells the modern and the atomic age with their numbers (STORY-123)', () => {
    expect(facts('unit/bomber')).toMatchObject({ Hinta: '120 tuotantoa', Vaatii: 'Kehittynyt lentäminen', Hyökkäys: '12', Puolustus: '1' });
    expect(facts('unit/mechinf')).toMatchObject({ Hinta: '50 tuotantoa', Puolustus: '6' });
    expect(facts('unit/armor')).toMatchObject({ Hinta: '80 tuotantoa', Hyökkäys: '10', Korvaa: 'Ritari' });
    expect(facts('building/nuclearplant')).toMatchObject({ Hinta: '240 tuotantoa', Ylläpito: '2 kultaa päivässä', Vaatii: 'Ydinvoima ja Tehdas' });
    // Those that lead nowhere further have an effect of their own
    expect(facts('advance/recycling').Tehtaat).toMatch(/2 tuotantoa/);
    expect(facts('advance/fusion').Voimalat).toMatch(/100 %/);
  });

  it('every advance opens something, changes something or leads on (STORY-123)', () => {
    for (const a of ADVANCE_LIST) expect(advanceEffects(a).length, a).toBeGreaterThan(0);
  });

  it('tells the era an advance opens from the era keys, on its page and among its effects', () => {
    expect(facts('advance/iron').Aikakausi).toBe('Rauta-aika alkaa, ja neuvonantajiksi tulevat uudet henkilöt omine bonuksineen');
    expect(facts('advance/bronze').Aikakausi).toBeUndefined();
  });

  it('tells the renaissance and the industrial age with their numbers: the ships, the power plant, the railroad and the governments (STORY-122)', () => {
    expect(facts('unit/transport')).toMatchObject({ Hinta: '50 tuotantoa', Hyökkäys: '0', Puolustus: '3', Kulkee: '4 ruutua päivässä', Kantaa: '8 yksikköä', Korvaa: 'Fregatti' });
    expect(facts('unit/battleship').Kantaa).toBeUndefined();
    expect(facts('building/powerplant')).toMatchObject({ Hinta: '160 tuotantoa', Ylläpito: '4 kultaa päivässä', Vaatii: 'Jalostus ja Tehdas' });
    expect(facts('advance/railroad').Rautatie).toMatch(/3 päivässä/);
    expect(facts('advance/democracy').Hallitus).toMatch(/kaksi tyytymätöntä/);
    expect(facts('advance/communism').Hallitus).toMatch(/^Vallankumous Kommunismiin/);
    // Those that open nothing themselves say where they lead (Sami 2026-12-22)
    for (const a of ['physics', 'chemistry', 'electricity', 'corporation', 'explosives']) expect(words(codexPage(`advance/${a}`)!.text), a).toMatch(/askel kohti seuraavia/);
  });
});
