import { expect, test } from '@playwright/test';

/**
 * A quick tap on a slow device (STORY-132): the browser gives the press and the release to the
 * page when it is free, so how long the press lasted is told by the events, not by the time
 * they are handled. The taps were lost when a frame of over 500 ms came between the two.
 */
test('a quick tap is a tap also when a long frame comes between its press and release (STORY-132)', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const ready = page.waitForEvent('console', { predicate: m => m.text().includes('3D globe ready'), timeout: 20_000 });
  await page.goto('./?classic&seed=42');
  await ready;
  await page.evaluate(() => (window as any).globeDebug.setDiscoveries(false));
  await page.getByRole('button', { name: 'Uusi peli' }).click();
  await page.waitForFunction(() => (window as any).globeGame.state.screen === 'playing', null, { timeout: 10_000 });
  await page.getByRole('button', { name: 'Tauko' }).click();
  const at = await page.evaluate(() => {
    const w = window as any;
    const near = (id: number) => [id, ...w.globeHexTiles.neighbors(id)];
    const s = w.globeGame.state;
    const busy = new Set(s.units.flatMap((u: { tile: number }) => near(u.tile)));
    const ring = [...new Set(near(s.units[s.selected].tile).flatMap(near).flatMap(near))] as number[];
    // The page is busy for 700 ms from the press on, as in a long frame
    document.querySelector('canvas')!.addEventListener('pointerdown', () => {
      const until = performance.now() + 700;
      while (performance.now() < until);
    });
    return ring.filter(id => !busy.has(id)).map(id => w.globeDebug.tileScreen(id) as [number, number] | null)
      .find(p => p && document.elementFromPoint(p[0], p[1]) === document.querySelector('canvas'))!;
  });
  await page.mouse.click(at[0], at[1]);
  await expect(page.locator('.tile-rows').filter({ hasText: 'Tuottaa' })).toBeVisible();
});
