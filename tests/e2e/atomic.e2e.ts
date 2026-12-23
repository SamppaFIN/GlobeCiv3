import { expect, test, type Page } from '@playwright/test';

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

/** The modern and the atomic age in the browser (STORY-123). */
const BUILT = ['factory', 'mfgplant', 'nuclearplant', 'hoover', 'seti', 'cure', 'apollo'];

test('the machines, the planes, the plants, the wonders and the two eras are shown (STORY-123)', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  const { port, near, sea } = await start(page, errors);
  await page.evaluate(({ land, water }) => {
    const d = (window as any).globeDebug;
    for (const a of ['industry', 'refining', 'combustion', 'automobile', 'flight', 'advflight', 'electronics', 'laborunion', 'nuclearpower', 'robotics', 'spaceflight', 'computers', 'genetics']) d.learn(a);
    ['mechinf', 'armor', 'artillery', 'fighter', 'bomber'].forEach((k, i) => d.spawnUnitAt(k, land[i % land.length]));
    d.spawnUnitAt('cruiser', water[2]);
  }, { land: near.filter(t => !sea.includes(t)), water: sea });
  await page.waitForTimeout(500);
  await page.screenshot({ path: testInfo.outputPath('machines.png') });
  await page.getByRole('button', { name: '3D-pelimerkit' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: testInfo.outputPath('machines-3d.png') });
  await page.getByRole('button', { name: '3D-pelimerkit' }).click();

  // The port's card: numbers, what is needed first, and one plant to a city
  const at = await page.evaluate((t: number) => (window as any).globeDebug.tileScreen(t), port);
  await page.mouse.click(at[0], at[1]);
  const card = page.getByRole('dialog', { name: 'Kivisalmi' });
  await expect(card).toBeVisible();
  await expect(card.getByRole('radio', { name: /^Panssarivaunu/ })).toContainText('80 tuotantoa · Hyökkäys 10');
  await expect(card.getByRole('radio', { name: /^Pommikone/ })).toContainText('120 tuotantoa · Hyökkäys 12');
  await expect(card.getByRole('radio', { name: /^Ydinvoimala/ })).toContainText('vaatii: Tehdas');
  await expect(card.getByRole('radio', { name: /^Ritari/ })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('atomic-city.png') });
  await page.evaluate(list => (window as any).globeDebug.giveBuildings(1, list), BUILT);
  await expect(card.getByRole('radio', { name: /voimala/i })).toHaveCount(0);
  await card.getByRole('button', { name: 'Sulje' }).click();

  // The two eras begin with their advances
  for (const [a, name, era] of [['automobile', 'Auto', 'Moderni aika'], ['fission', 'Ydinfissio', 'Atomiaika']]) {
    await page.evaluate(id => (window as any).globeDebug.gain(id), a);
    const found = page.locator('.advance-card');
    await expect(found.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(found).toContainText(era);
    await page.screenshot({ path: testInfo.outputPath(`${a}.png`) });
    // The player's own hand: the next study is chosen first
    await found.getByRole('radiogroup', { name: 'Tutki seuraavaksi' }).getByRole('radio').first().click();
    await found.getByRole('button', { name: 'Jatka', exact: true }).click();
  }
  // The buildings from near by
  await page.mouse.move(640, 400);
  for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, -260); await page.waitForTimeout(250); }
  await page.waitForTimeout(900);
  await page.screenshot({ path: testInfo.outputPath('buildings.png') });
  expect(errors).toEqual([]);
});
