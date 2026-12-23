import { expect, test, type Page } from '@playwright/test';

/** The nuclear war of the realms on the map, from the planet level's button (STORY-133). */
type City = { name: string; tile: number; size: number };
const own = (page: Page) => page.evaluate(() => (window as any).globeGame.state.cities as City[]);
const theirs = (page: Page) => page.evaluate(() => ((window as any).globeDebug.rivals() as { cities: City[] }[]).flatMap(r => r.cities));
const roundDone = (page: Page) => page.waitForFunction(() => { const w = (window as any).globeWar; return !w || ['orders', 'end'].includes(w.phase); }, null, { timeout: 120_000 });
/** Ohita, if the playback still goes: its button may be gone by the time of a click. */
const skip = (page: Page) => page.evaluate(() => (window as any).globeWar.skip());
/** The size of each city in the war by its people, and by the map. */
const inWar = (page: Page) => page.evaluate(() => (window as any).globeWar.war.leaders.flatMap((l: any) => l.cities.filter((c: any) => c.state >= 0 && c.people > 0).map((c: any) => [c.state, Math.ceil(c.people / 4)])) as [number, number][]);
const byTile = (a: [number, number], b: [number, number]) => a[0] - b[0];

async function toPlanet(page: Page, errors: string[]) {
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const ready = page.waitForEvent('console', { predicate: m => m.text().includes('3D globe ready'), timeout: 30_000 });
  await page.goto('./?classic&seed=42');
  await ready;
  await page.evaluate(() => (window as any).globeDebug.setDiscoveries(false));
  await page.getByRole('button', { name: 'Uusi peli' }).click();
  await page.waitForFunction(() => (window as any).globeGame.state.screen === 'playing', null, { timeout: 15_000 });
  await page.evaluate(() => { const w = window as any; w.globeDebug.foundHere(w.globeGame.state.units.find((u: any) => u.kind === 'settler').tile); w.globeDebug.fastForward(4); });
  await page.waitForFunction(() => (window as any).globeDebug.rivals().filter((r: any) => r.cities.length).length > 1, null, { timeout: 60_000 });
  await page.getByRole('button', { name: 'Tauko' }).click();
  await page.evaluate(() => (window as any).globeDebug.readyNuclear([9, 7, 6, 5, 3], [[8, 6, 5, 4], [7, 5, 4], [6, 4]]));
}

test('the planet level\'s button opens a briefing, and a round is fought with the map\'s own cities, also after a reload (STORY-133)', async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  await toPlanet(page, errors);
  for (let i = 0; i < 5 && (await page.evaluate(() => (window as any).globeGame.state.level)) !== 0; i++) { await page.keyboard.press('-'); await page.waitForTimeout(700); }
  const top = page.locator('.hud-top');
  if (!(await page.getByRole('button', { name: 'Ydinsota…' }).isVisible())) await page.keyboard.press('i');
  await expect(top.getByText('Valmis aloitettavaksi')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('button.png') });
  const day = await page.evaluate(() => (window as any).globeGame.state.day);

  // Not yet: nothing has begun
  await page.getByRole('button', { name: 'Ydinsota…' }).click();
  const brief = page.getByRole('dialog', { name: 'Aloita ydinsota' });
  await expect(brief.getByRole('list', { name: 'Vastustajat' }).getByRole('listitem')).toHaveCount(await page.evaluate(() => (window as any).globeDebug.rivals().filter((r: any) => r.cities.length).length));
  await page.screenshot({ path: testInfo.outputPath('brief.png') });
  for (const b of await brief.getByRole('button').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  await brief.getByRole('button', { name: 'Ei vielä' }).click();
  await expect(brief).toBeHidden();
  expect(await page.evaluate(() => (window as any).globeWar ?? null)).toBeNull();

  await page.getByRole('button', { name: 'Ydinsota…' }).click();
  await brief.getByRole('button', { name: 'Sotaan!' }).click();
  const panel = page.getByRole('region', { name: 'Ydinsota' });
  await expect(panel.getByText('Kierros 1')).toBeVisible();
  await expect(top).toBeHidden();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: testInfo.outputPath('war.png') });

  // Rounds on the player's orders: the map follows
  for (let k = 0; k < 3; k++) {
    await panel.getByRole('button', { name: 'Rakenna', exact: true }).click();
    await panel.getByRole('button', { name: 'Valmis' }).click();
    await skip(page);
    await roundDone(page);
  }
  const map = [...(await own(page)), ...(await theirs(page))].map((c): [number, number] => [c.tile, c.size]).sort(byTile);
  const war = (await inWar(page)).sort(byTile);
  const inBoth = map.filter(([t]) => war.some(([x]) => x === t));
  expect(inBoth).toEqual(war);
  expect(await page.evaluate(() => (window as any).globeGame.state.day)).toBe(day);
  await page.screenshot({ path: testInfo.outputPath('rounds.png') });

  // The page closed in the middle: the war goes on where it was
  const before = await page.evaluate(() => JSON.stringify((window as any).globeWar.war));
  expect(await page.evaluate(() => (window as any).globeDebug.saveNow())).toBe(true);
  const again = page.waitForEvent('console', { predicate: m => m.text().includes('3D globe ready'), timeout: 30_000 });
  await page.reload();
  await again;
  await page.getByRole('button', { name: /^Jatka/ }).click();
  await expect(panel.getByText('Kierros 4')).toBeVisible({ timeout: 20_000 });
  expect(await page.evaluate(() => JSON.stringify((window as any).globeWar.war))).toBe(before);

  // To the end: the player's rivals lay down their arms, and the last one standing wins
  await page.evaluate(() => { const w = (window as any).globeWar.war; w.leaders.slice(0, 4).forEach((l: any) => l.cities.forEach((c: any) => { c.people = 0; })); });
  await panel.getByRole('button', { name: 'Rakenna', exact: true }).click();
  await panel.getByRole('button', { name: 'Valmis' }).click();
  await skip(page);
  const end = page.getByRole('region', { name: 'Sota päättyi' });
  await expect(end.getByRole('heading', { name: 'Voitit sodan!' })).toBeVisible({ timeout: 60_000 });
  await page.screenshot({ path: testInfo.outputPath('end.png') });
  await end.getByRole('button', { name: 'Takaisin kartalle' }).click();
  await expect(panel).toBeHidden();
  await expect(top).toBeVisible();
  expect(await theirs(page)).toEqual([]);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: testInfo.outputPath('after.png') });
  expect(errors).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('the briefing and the war fit, and a tap on a rival\'s city opens what can be done to it (STORY-133)', async ({ page }, testInfo) => {
    test.setTimeout(300_000);
    const errors: string[] = [];
    await toPlanet(page, errors);
    await page.evaluate(() => (window as any).globeDebug.openNuclear());
    const brief = page.getByRole('dialog', { name: 'Aloita ydinsota' });
    await expect(brief).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('phone-brief.png') });
    await brief.getByRole('button', { name: 'Sotaan!' }).click();
    const panel = page.getByRole('region', { name: 'Ydinsota' });
    await expect(panel.getByText('Kierros 1')).toBeVisible();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: testInfo.outputPath('phone-war.png') });
    const floor = (await panel.boundingBox())!.y;
    let opened = false;
    for (const m of await page.locator('.nw-city:not([hidden]):not([data-leader="4"])').all()) {
      const b = (await m.boundingBox())!;
      if (b.y < 130 || b.y + b.height > floor) continue;
      await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
      opened = true;
      break;
    }
    expect(opened).toBe(true);
    await expect(page.getByRole('dialog', { name: 'Kaupunki' }).getByRole('button', { name: 'Propaganda' })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('phone-city.png') });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
});
