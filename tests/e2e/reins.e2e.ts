import { expect, test, type Page } from '@playwright/test';

/**
 * The reins for a visit (STORY-014, criterion 2): with the state level open and its advisor
 * running it, the player goes down to the city area, takes its reins, and gets the city area's own
 * controls; rising above it gives the level back to its advisor. The city level's reins go back as
 * the view leaves the city, and a game continued from its save keeps the reins it was saved with.
 */
const state = (page: Page) => page.evaluate(() => (window as any).globeGame.state);
const playerCommands = (page: Page) => page.evaluate(() => ((window as any).globeGame.state.commands as { by: string; kind: string }[]).filter(c => c.by === 'player').map(c => c.kind));

/** The next level by its goal, its card put off and the advisor named chosen for it. */
async function rise(page: Page, card: RegExp, advisor: RegExp) {
  await page.evaluate(() => (window as any).globeDebug.rise());
  const dialog = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: card }) });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Myöhemmin' }).click();
  await page.getByRole('dialog', { name: /^Kuka hoitaa/ }).getByRole('button', { name: advisor }).click();
}

/** The camera over the capital at a share of the city area's frame: arrived at the level, not flying. */
async function over(page: Page, share: number, level: number) {
  const capital = (await state(page)).cities[0].tile as number;
  await page.evaluate(([t, k]) => {
    const w = window as any;
    w.globeCamera.flyTo(w.globeHexTiles.tileCenter(t), w.globeLevels.state.frames[3] * k, 0);
  }, [capital, share] as const);
  await page.waitForFunction(l => {
    const s = (window as any).globeLevels.state;
    return s.level === l && !s.flying;
  }, level, { timeout: 20_000 });
}

async function startUnderAdvisors(page: Page, errors: string[]) {
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const ready = page.waitForEvent('console', { predicate: m => m.text().includes('3D globe ready'), timeout: 20_000 });
  await page.goto('./?seed=42');
  await ready;
  await page.evaluate(() => (window as any).globeDebug.setDiscoveries(false));
  await page.getByRole('button', { name: 'Uusi peli' }).click();
  await page.waitForFunction(() => (window as any).globeGame.state.screen === 'playing', null, { timeout: 15_000 });
  await page.evaluate(() => (window as any).globeDebug.setSiteOffers(false));
  await page.getByRole('button', { name: 'Valitse neuvonantaja' }).click();
  await page.getByRole('dialog', { name: 'Kuka hoitaa kaupunkiasi?' }).getByRole('button', { name: /^Ruokkija/ }).click();
  await page.getByRole('dialog', { name: 'Opastus' }).getByRole('button', { name: 'Ohita' }).click();
  // Paused by the game's state, not by the button's words (STORY-117)
  await page.evaluate(() => { if (!(window as any).globeGame.state.paused) (document.querySelector('.hud-pause') as HTMLButtonElement).click(); });
  await rise(page, /kaupunkialue avautui/, /^Kasvattaja/);
  await rise(page, /lääni avautui/, /^Asuttaja/);
  await rise(page, /^Valtio avautui/, /^Laajentaja/);
  const s = await state(page);
  expect([s.openLevel, s.townAdvisor, s.cityAdvisor, s.provinceAdvisor, s.stateAdvisor]).toEqual([1, 'feed', 'growth', 'settle', 'expand']);
}

test('the reins of the city area for a visit: its own controls, and the advisor goes on as the view rises (STORY-014)', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  await startUnderAdvisors(page, errors);

  // The city area under its advisor: no unit panel, and the own hand offers the reins for a visit
  await over(page, 1, 3);
  await expect(page.getByRole('button', { name: /^Neuvonantaja: Kasvattaja/ })).toBeVisible();
  await expect(page.locator('.hud-unit')).toBeHidden();
  const take = page.getByRole('button', { name: 'Ota ohjat tämän käynnin ajaksi' });
  await expect(take).toBeVisible();
  await take.click();
  expect((await state(page)).reins).toEqual({ city: 'growth' });
  expect((await state(page)).cityAdvisor).toBe('none');
  await expect(page.getByRole('button', { name: 'Neuvonantaja: Omat ohjat · Kasvattaja jatkaa, kun nouset' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('reins-taken.png') });

  // The city area's own controls: a unit's mode and a city's build, each the player's command
  await expect(page.locator('.hud-unit')).toBeVisible();
  const before = (await playerCommands(page)).length;
  const mode = page.getByRole('radiogroup', { name: 'Moodi' });
  const now = await page.evaluate(() => { const s = (window as any).globeGame.state; return s.units[s.selected]?.mode as string; });
  await mode.locator('label', { hasText: now === 'gather' ? 'Tutki' : 'Kerää' }).click();
  await page.getByRole('button', { name: 'Luettelo: kaupungit, yksiköt, talous ja diplomatia' }).click();
  const list = page.getByRole('dialog', { name: 'Luettelo' });
  const capital = (await state(page)).cities[0];
  await list.locator('.list-row').filter({ hasText: capital.name }).first().click();
  const card = page.getByRole('dialog', { name: capital.name });
  await expect(card).toBeVisible();
  const builds = card.getByRole('radiogroup', { name: 'Rakenna' });
  await expect(builds).toBeVisible();
  const pick = builds.getByRole('radio').filter({ hasNot: page.locator('[aria-checked="true"]') }).first();
  await pick.click();
  await card.getByRole('button', { name: 'Sulje' }).click();
  const acts = (await playerCommands(page)).slice(before);
  expect(acts).toContain('mode');
  expect(acts).toContain('build');

  // Up to the province: the Kasvattaja goes on, told so, and the release is the player's command
  await page.keyboard.press('-');
  await page.waitForFunction(() => (window as any).globeGame.state.cityAdvisor === 'growth', null, { timeout: 20_000 });
  expect((await state(page)).reins).toEqual({});
  expect((await playerCommands(page)).at(-1)).toBe('release');
  await expect(page.getByRole('status')).toContainText('Kaupunkialue: Kasvattaja');
  await page.screenshot({ path: testInfo.outputPath('reins-released.png') });

  // The city level: its reins go back as the view leaves the city, though the view stays at the city area
  await over(page, 0.3, 3);
  await expect(page.getByRole('button', { name: /^Neuvonantaja: Ruokkija/ })).toBeVisible();
  await page.getByRole('button', { name: 'Ota ohjat tämän käynnin ajaksi' }).click();
  expect((await state(page)).reins).toEqual({ town: 'feed' });
  await over(page, 1, 3);
  await page.waitForFunction(() => (window as any).globeGame.state.townAdvisor === 'feed', null, { timeout: 20_000 });
  expect((await state(page)).reins).toEqual({});
  expect(errors).toEqual([]);
});

test('the reins held come back with the saved game, and the flight in does not give them back (STORY-014)', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  await startUnderAdvisors(page, errors);
  await over(page, 1, 3);
  await page.getByRole('button', { name: 'Ota ohjat tämän käynnin ajaksi' }).click();
  expect((await state(page)).reins).toEqual({ city: 'growth' });
  expect(await page.evaluate(() => (window as any).globeDebug.saveNow())).toBe(true);
  const released = (await playerCommands(page)).filter(k => k === 'release').length;

  await page.goto('./?seed=42');
  await page.getByRole('button', { name: /^Jatka/ }).click();
  await page.waitForFunction(() => {
    const w = window as any;
    return w.globeGame.state.screen === 'playing' && !w.globeLevels.state.flying;
  }, null, { timeout: 20_000 });
  // Landed at the city area: the reins are held, and no release came during the flight
  expect((await page.evaluate(() => (window as any).globeLevels.state.level))).toBe(3);
  expect((await state(page)).reins).toEqual({ city: 'growth' });
  expect((await playerCommands(page)).filter(k => k === 'release').length).toBe(released);
  await expect(page.getByRole('button', { name: 'Neuvonantaja: Omat ohjat · Kasvattaja jatkaa, kun nouset' })).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('the reins are taken on the advisor card, a touch target of at least 44 px (STORY-014)', async ({ page }, testInfo) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    await startUnderAdvisors(page, errors);
    await over(page, 1, 3);
    // A phone shows the chosen face only: its card holds the own hand
    await page.getByRole('button', { name: /^Neuvonantaja: Kasvattaja/ }).tap();
    const card = page.getByRole('dialog', { name: 'Neuvonantaja' });
    const take = card.getByRole('button', { name: 'Ota ohjat tämän käynnin ajaksi' });
    await expect(take).toBeVisible();
    const box = (await take.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await take.tap();
    expect((await state(page)).reins).toEqual({ city: 'growth' });
    await expect(card.getByRole('button', { name: 'Omat ohjat · Kasvattaja jatkaa, kun nouset' })).toHaveAttribute('aria-pressed', 'true');
    await card.getByRole('button', { name: 'Sulje' }).tap();
    await expect(page.locator('.hud-unit')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('reins-phone.png') });
    expect(errors).toEqual([]);
  });
});
