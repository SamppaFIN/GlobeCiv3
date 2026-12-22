import { expect, test, type Page } from '@playwright/test';

const state = (page: Page) => page.evaluate(() => (window as any).globeGame.state);

/** A game paused with its first city standing and a port by the sea, in the player's own hand. */
async function start(page: Page, errors: string[]): Promise<{ port: number; near: number[]; sea: number[] }> {
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const ready = page.waitForEvent('console', { predicate: m => m.text().includes('3D globe ready'), timeout: 20_000 });
  await page.goto('./?classic&seed=42');
  await ready;
  await page.evaluate(() => { const d = (window as any).globeDebug; d.setDiscoveries(false); });
  await page.getByRole('button', { name: 'Uusi peli' }).click();
  await page.waitForFunction(() => (window as any).globeGame.state.screen === 'playing', null, { timeout: 10_000 });
  await page.getByRole('button', { name: 'Tauko' }).click();
  await page.evaluate(() => { const d = (window as any).globeDebug; d.setRaids?.(false); d.foundHere((window as any).globeGame.state.units[0].tile); });
  const sea = await page.evaluate(() => (window as any).globeDebug.seaScene());
  expect(sea).not.toBeNull();
  await page.evaluate((port: number) => (window as any).globeDebug.foundHere(port), sea.port);
  await page.waitForTimeout(600);
  return sea;
}

const pick = async (page: Page, re: RegExp) => {
  const name = page.locator('.hud-unit-name');
  for (let i = 0; i < 14 && !re.test((await name.textContent()) ?? ''); i++) {
    const prev = (await name.textContent())!;
    await page.locator('.hud-unit').click();
    await expect(name).not.toHaveText(prev);
  }
  await expect(name).toHaveText(re);
};

/** A ship's order from the unit panel (STORY-122): those who come along, then a tap on the map. */
test('a ship takes the units chosen in its panel over the sea to the tile tapped (STORY-122)', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  const { sea } = await start(page, errors);
  await page.evaluate(() => { const d = (window as any).globeDebug; for (const a of ['mapmaking', 'navigation']) d.learn(a); d.spawnUnit('musketeer', 1); d.spawnUnit('cannon', 1); d.spawnUnit('sail', 1); });
  await pick(page, /^Purjelaiva/);
  await expect(page.locator('.hud-unit-status')).toHaveText('Odottaa · 0/3 kyydissä');
  await page.getByRole('button', { name: 'Lähetä matkaan' }).click();
  await expect(page.locator('.hud-voyage-hint')).toHaveText('Kyytiin 0/3. Valitse yksiköt ja napauta kartalta määränpää.');
  const board = page.locator('.hud-board');
  const cannon = board.getByRole('button', { name: /^Tykki/ });
  await cannon.click();
  await board.getByRole('button', { name: /^Muskettisoturi/ }).click();
  await expect(cannon).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.hud-voyage-hint')).toContainText('Kyytiin 2/3');
  expect((await cannon.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({ path: testInfo.outputPath('ship-order.png') });
  // A tile of the open sea in view, clear of the panels, the farthest of them
  const at = await page.evaluate((tiles: number[]) => tiles.map(t => (window as any).globeDebug.tileScreen(t)).filter(p => p && p[1] > 100 && p[0] > 60 && p[0] < innerWidth - 60).at(-1), sea);
  await page.mouse.click(at[0], at[1]);
  await expect(page.locator('.hud-voyage-plan')).toBeHidden();
  await page.evaluate(() => (window as any).globeDebug.fastForward(1));
  await page.waitForFunction(() => /Purjehtii/.test(document.querySelector('.hud-unit-status')?.textContent ?? ''), null, { timeout: 60_000 });
  await page.screenshot({ path: testInfo.outputPath('ship-sailing.png') });
  await expect(page.locator('.hud-unit-status')).toContainText('2/3 kyydissä');
  expect(errors).toEqual([]);
});

/** The figures, the city's card and the advances of the two ages (STORY-122). */
test('the ships, the factory, the governments and the eras of the renaissance and the industrial age are shown (STORY-122)', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  const { port, near, sea } = await start(page, errors);
  await page.evaluate(({ land, water }) => {
    const d = (window as any).globeDebug;
    for (const a of ['navigation', 'magnetism', 'steam', 'railroad', 'gunpowder', 'metallurgy', 'conscription', 'democracy', 'communism', 'refining', 'industry', 'steel']) d.learn(a);
    ['sail', 'frigate', 'transport', 'ironclad', 'battleship'].forEach((k, i) => d.spawnUnitAt(k, water[(i * 3) % water.length]));
    ['rifleman', 'cannon'].forEach((k, i) => d.spawnUnitAt(k, land[i % land.length]));
    for (const t of land) d.addRail(t);
  }, { land: near.filter(t => !sea.includes(t)), water: sea });
  // The figures side by side around the port
  await page.waitForTimeout(500);
  await page.screenshot({ path: testInfo.outputPath('ships.png') });
  const at = await page.evaluate((t: number) => (window as any).globeDebug.tileScreen(t), port);
  await page.mouse.click(at[0], at[1]);
  const card = page.getByRole('dialog', { name: 'Kivisalmi' });
  await expect(card).toBeVisible();
  await expect(card.getByRole('radio', { name: /^Kuljetuslaiva/ })).toContainText('50 tuotantoa · Vie kahdeksan yksikköä meren yli');
  await expect(card.getByRole('radio', { name: /^Tehdas/ })).toContainText('200 tuotantoa, 4 kultaa/pv · Tuotantoon 50 % lisää');
  await expect(card.getByRole('radio', { name: /^Voimala/ })).toContainText('vaatii: Tehdas');
  await expect(card.getByRole('radio', { name: /^Purjelaiva/ })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('industrial-city.png') });
  await card.getByRole('button', { name: 'Sulje' }).click();
  await page.evaluate(() => (window as any).globeDebug.gain('steel'));
  const steel = page.locator('.advance-card');
  await expect(steel.getByRole('heading', { name: 'Teräs' })).toBeVisible();
  await expect(steel).toContainText('Teollinen aika');
  await page.screenshot({ path: testInfo.outputPath('steel.png') });
  expect((await state(page)).cities).toHaveLength(2);
  expect(errors).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('a ship\'s order fits the panel, its buttons big enough to tap (STORY-122)', async ({ page }, testInfo) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    await start(page, errors);
    await page.evaluate(() => { const d = (window as any).globeDebug; d.learn('navigation'); for (const k of ['musketeer', 'cannon', 'worker', 'caravan', 'transport']) d.spawnUnit(k, 1); });
    await pick(page, /^Kuljetuslaiva/);
    await page.getByRole('button', { name: 'Lähetä matkaan' }).click();
    const buttons = page.locator('.hud-ship button:visible, .hud-board button:visible');
    expect(await buttons.evaluateAll(els => els.filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight; }).map(e => e.textContent))).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath('ship-order-phone.png') });
    expect(errors).toEqual([]);
  });
});
