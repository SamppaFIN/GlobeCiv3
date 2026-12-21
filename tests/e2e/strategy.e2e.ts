import { expect, test, type Page } from '@playwright/test';

const state = (page: Page) => page.evaluate(() => (window as any).globeGame.state);

/** A game paused with its first city standing, the city card open. */
async function start(page: Page, errors: string[]) {
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const ready = page.waitForEvent('console', { predicate: m => m.text().includes('3D globe ready'), timeout: 20_000 });
  await page.goto('./?classic&seed=42');
  await ready;
  await page.evaluate(() => (window as any).globeDebug.setDiscoveries(false));
  await page.getByRole('button', { name: 'Uusi peli' }).click();
  await page.waitForFunction(() => (window as any).globeGame.state.screen === 'playing', null, { timeout: 10_000 });
  await page.getByRole('button', { name: 'Tauko' }).click();
  const name = page.locator('.hud-unit-name');
  for (let i = 0; i < 3 && (await name.textContent()) !== 'Uudisasukas'; i++) {
    const prev = (await name.textContent())!;
    await page.locator('.hud-unit').click();
    await expect(name).not.toHaveText(prev);
  }
  await page.getByRole('button', { name: 'Perusta kaupunki tähän' }).click();
  await page.locator('.hud-speed label', { hasText: '4×' }).click();
  await page.waitForFunction(() => (window as any).globeGame.state.cities.length === 1, null, { timeout: 60_000 });
  await page.getByRole('button', { name: 'Tauko' }).click();
  await expect(page.getByRole('dialog', { name: 'Aamuranta' })).toBeVisible();
}

/** The city area's advisor comes about a grown city's direction (STORY-128). */
test('the advisor suggests a direction, the game waits, and the city card shows and changes it (STORY-128)', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  await start(page, errors);
  const city = page.getByRole('dialog', { name: 'Aamuranta' });
  // In the player's own hand the card has no direction
  await expect(city.locator('.city-direction')).toBeHidden();
  await city.getByRole('button', { name: 'Sulje' }).click();
  await page.evaluate(() => (window as any).globeDebug.setAdvisors({ city: 'growth' }));
  // The game runs at 4× when the card comes
  await page.getByRole('button', { name: 'Jatka' }).click();
  await page.evaluate(() => { const d = (window as any).globeDebug; d.setCitySize(0, 5); d.suggest(0); });

  const card = page.getByRole('dialog', { name: 'Aamuranta: uusi suunta?' });
  await expect(card).toBeVisible();
  await expect(card.locator('.discovery-kicker')).toHaveText(/^Neuvonantaja · Kasvattaja \S+/);
  await expect(card.locator('.discovery-portrait svg')).toBeVisible();
  await expect(card.locator('.discovery-body')).toContainText('Aamuranta on kasvanut kokoon 5, ja ');
  const options = card.locator('.discovery-option');
  await expect(options).toHaveCount(4);
  await expect(options.last()).toContainText('Jatka ennallaan');
  // A hungry city of a size set by the test: no negative surplus in words
  await expect(card).not.toContainText('yli -');
  // What the advisor recommends is first and marked, and it follows the land
  const look = await page.evaluate(() => (window as any).globeDebug.strategyOutlook(0));
  const names: Record<string, string> = { grow: 'Kasva', produce: 'Tuota', expand: 'Laajene' };
  await expect(card.locator('.discovery-tag')).toHaveCount(look.recommended ? 1 : 0);
  if (look.recommended) await expect(options.first()).toContainText(`${names[look.recommended]} Suositus`);
  for (const b of await options.all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({ path: testInfo.outputPath('strategy.png') });

  // The game waits: running, no day passes while the card is open
  await page.waitForFunction(() => !(window as any).globeDebug.dayRunning());
  const day = (await state(page)).day;
  await page.waitForTimeout(1500);
  expect((await state(page)).day).toBe(day);
  await card.getByRole('button', { name: /^Tuota/ }).click();
  await expect(card).toBeHidden();
  let s = await state(page);
  // The game goes on at once, so the advisor's builds may already follow the player's command
  expect(s.commands.filter((c: { by: string }) => c.by === 'player').at(-1)).toMatchObject({ kind: 'strategy' });
  expect(s.proposal).toBeNull();
  expect(s.cities[0].strategy).toBe('produce');

  // The city's own card tells the direction and opens the same choice
  await page.evaluate(() => (window as any).globeDebug.openCity(0));
  const button = city.getByRole('button', { name: 'Suunta: Tuota · vaihda' });
  await expect(button).toBeVisible();
  expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({ path: testInfo.outputPath('strategy-city.png') });
  await button.click();
  await expect(card).toBeVisible();
  await expect(card.locator('.discovery-body')).toContainText('Suunta on nyt Tuota.');
  await card.getByRole('button', { name: /^Kasva/ }).click();
  s = await state(page);
  expect(s.cities[0].strategy).toBe('grow');

  // On a phone the card fits the screen
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => (window as any).globeDebug.suggest(0));
  await expect(card).toBeVisible();
  const box = (await card.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(box.y).toBeGreaterThanOrEqual(0);
  await page.screenshot({ path: testInfo.outputPath('strategy-phone.png') });
  await card.getByRole('button', { name: /^Jatka ennallaan/ }).click();
  expect((await state(page)).cities[0].strategy).toBe('grow');
  expect(errors).toEqual([]);
});

/** The middle ages (STORY-124) on the city's card and the advance's. */
test('Gunpowder opens the middle ages and the musketeer takes the soldiers\' place; the university waits for its library (STORY-124)', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  await start(page, errors);
  const city = page.getByRole('dialog', { name: 'Aamuranta' });
  const build = (re: RegExp) => city.getByRole('radio', { name: re });
  await expect(build(/^Soturi/)).toHaveCount(1);
  await expect(build(/^Muskettisoturi/)).toContainText('vaatii: Ruuti');
  await expect(build(/^Yliopisto/)).toContainText('vaatii: Yliopistolaitos');
  await page.evaluate(() => (window as any).globeDebug.learn('academia'));
  await expect(build(/^Yliopisto/)).toContainText('vaatii: Kirjasto');
  await expect(build(/^Yliopisto/)).toBeDisabled();
  await page.evaluate(() => { const d = (window as any).globeDebug; for (const a of ['bronze', 'iron', 'horseback', 'wheel', 'chivalry', 'religion', 'banking', 'medicine', 'gunpowder']) d.learn(a); });
  for (const gone of [/^Soturi/, /^Falangi/, /^Miekkamies/, /^Ratsumies/, /^Sotavaunut/]) await expect(build(gone)).toHaveCount(0);
  await expect(build(/^Muskettisoturi/)).toContainText('30 tuotantoa · Puolustaa kaupunkia, kolme kertaa soturia vahvempi');
  await expect(build(/^Ritari/)).toContainText('40 tuotantoa');
  await expect(build(/^Bachin katedraali/)).toContainText('400 tuotantoa');
  await build(/^Muskettisoturi/).click();
  await expect.poll(async () => (await state(page)).cities[0].build).toBe('musketeer');
  await page.screenshot({ path: testInfo.outputPath('medieval-city.png') });
  await city.getByRole('button', { name: 'Sulje' }).click();
  await page.evaluate(() => { const d = (window as any).globeDebug; for (const k of ['musketeer', 'knight']) d.spawnUnit(k, 0); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: testInfo.outputPath('medieval-units.png') });

  // The advance's card tells the era and what the musketeer replaces
  await page.evaluate(() => (window as any).globeDebug.gain('gunpowder'));
  const card = page.locator('.advance-card');
  await expect(card.getByRole('heading', { name: 'Ruuti' })).toBeVisible();
  await expect(card).toContainText('Keskiaika');
  await expect(card).toContainText('niitä ei voi enää rakentaa, ja jo rakennetut pysyvät');
  await page.screenshot({ path: testInfo.outputPath('gunpowder.png') });
  expect(errors).toEqual([]);
});
