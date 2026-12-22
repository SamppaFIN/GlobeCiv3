import { expect, test, type Page } from '@playwright/test';

/** The flat figures and the 3D pieces (STORY-131). */

const KINDS = ['settler', 'worker', 'caravan', 'warrior', 'phalanx', 'musketeer', 'rifleman', 'horseman', 'swordsman', 'chariot', 'knight', 'catapult', 'cannon'];
const SHIPS = ['sail', 'frigate', 'transport', 'ironclad', 'battleship'];
const pieces = (page: Page) => page.evaluate(() => (window as any).globeDebug.province().pieces as number);

async function start(page: Page, errors: string[]) {
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const ready = page.waitForEvent('console', { predicate: m => m.text().includes('3D globe ready'), timeout: 20_000 });
  await page.goto('./?classic&seed=42');
  await ready;
  await page.evaluate(() => (window as any).globeDebug.setDiscoveries(false));
  await page.getByRole('button', { name: 'Uusi peli' }).click();
  await page.waitForFunction(() => (window as any).globeGame.state.screen === 'playing', null, { timeout: 15_000 });
  await page.getByRole('button', { name: 'Tauko' }).click();
}

/** Every kind of unit round a port, with a road, a railroad, a field and a mine. */
async function crowd(page: Page) {
  await page.evaluate(({ kinds, ships }) => {
    const d = (window as any).globeDebug;
    d.foundHere((window as any).globeGame.state.units[0].tile);
    const { port, near, land, sea } = d.seaScene();
    d.foundHere(port);
    const water = new Set(sea);
    kinds.forEach((k: string, i: number) => d.spawnUnitAt(k, land[i % land.length]));
    ships.forEach((k: string, i: number) => d.spawnUnitAt(k, sea[(i * 3) % sea.length]));
    for (const t of near) if (!water.has(t)) d.addRail(t);
  }, { kinds: KINDS, ships: SHIPS });
  await page.waitForTimeout(800);
}

test('the switch turns every figure into a 3D piece and back, and the choice is kept (STORY-131)', async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  await start(page, errors);
  await crowd(page);
  const button = page.getByRole('button', { name: '3D-pelimerkit' });
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(await pieces(page)).toBe(0);
  await page.screenshot({ path: testInfo.outputPath('flat.png') });
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => pieces(page)).toBeGreaterThanOrEqual(KINDS.length + SHIPS.length + 2);
  await page.waitForTimeout(300);
  console.log('PIECES', await page.evaluate(async () => {
    const button = document.querySelector<HTMLButtonElement>('.hud-pieces')!;
    const median = async () => {
      const ms: number[] = [];
      let last = performance.now();
      for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); const now = performance.now(); ms.push(now - last); last = now; }
      return Math.round(ms.sort((a, b) => a - b)[20]);
    };
    const solid = await median();
    button.click();
    const flat = await median();
    button.click();
    return JSON.stringify({ solidMs: solid, flatMs: flat });
  }));
  await page.screenshot({ path: testInfo.outputPath('solid.png') });
  await page.reload();
  await page.waitForFunction(() => (window as any).globeGame?.state.screen === 'start', null, { timeout: 20_000 });
  // The switch is on the game's screen, not on the first one
  await page.getByRole('button', { name: /^Jatka/ }).click();
  await expect(button).toHaveAttribute('aria-pressed', 'true', { timeout: 15_000 });
  expect(errors).toEqual([]);
});

test('a tap on a 3D piece chooses the unit, and the switch brings the flat ones back (STORY-131)', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  await start(page, errors);
  await page.getByRole('button', { name: '3D-pelimerkit' }).click();
  await expect.poll(() => pieces(page)).toBeGreaterThan(0);
  const units = await page.evaluate(() => (window as any).globeGame.state.units.map((u: any) => ({ name: u.name, tile: u.tile })));
  const other = units.find((u: any) => u.tile !== units[0].tile) ?? units[0];
  const at = await page.evaluate(t => (window as any).globeDebug.tileScreen(t), other.tile);
  await page.mouse.click(at[0], at[1] - 8);
  await expect(page.locator('.hud-unit')).toContainText(other.name);
  await page.getByRole('button', { name: '3D-pelimerkit' }).click();
  await expect.poll(() => pieces(page)).toBe(0);
  expect(errors).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('the switch is large enough and no notice covers it (STORY-131)', async ({ page }) => {
    test.setTimeout(120_000);
    await start(page, []);
    const button = page.getByRole('button', { name: '3D-pelimerkit' });
    const box = (await button.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    const notice = (await page.locator('.hud-notice').boundingBox())!;
    expect(notice.y).toBeGreaterThanOrEqual(box.y + box.height);
  });
});
