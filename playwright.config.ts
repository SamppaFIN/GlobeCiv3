import { defineConfig, devices } from '@playwright/test';

const CI = !!process.env.CI;
// Not 3000 (Sami's dev server) or 4173 (manual vite preview); E2E_PORT when another project holds it
const PORT = Number(process.env.E2E_PORT) || 4175;

export default defineConfig({
  testDir: 'tests/e2e',
  // .e2e.ts keeps these files out of Vitest's *.test / *.spec pattern
  testMatch: /.*\.e2e\.ts$/,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  // Parallel SwiftShader renderers compete for the runner's CPU cores and time out
  workers: CI ? 1 : undefined,
  // 'github' turns failures into check-run annotations, readable without logs access
  reporter: CI ? [['list'], ['github'], ['html', { open: 'never' }]] : 'list',
  // A frame can take over 5 s on a GPU-less runner, and what a click does shows on the next one (STORY-132)
  expect: { timeout: CI ? 15_000 : 5_000 },
  use: {
    baseURL: `http://localhost:${PORT}/GlobeCiv3/`,
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        // SwiftShader draws 1280×800 at ~15 fps locally and slower on CI runners.
        // Half the device pixel ratio keeps CSS coordinates but renders a quarter of the pixels.
        deviceScaleFactor: CI ? 0.5 : 1,
        // Locally: installed Chrome with the real GPU. CI runners have no GPU,
        // so WebGL runs on SwiftShader, which Chrome only allows when asked explicitly.
        channel: CI ? undefined : 'chrome',
        launchOptions: { args: CI ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [] },
      },
    },
  ],
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort --open false`,
    url: `http://localhost:${PORT}/GlobeCiv3/`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
