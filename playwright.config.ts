import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:5173/music-school/';

/**
 * Target phone: 5.3", 720×1480 px, 18.5:9, ~311 ppi → DPR 2 → 360×740 CSS px.
 * The viewport is the screen minus status bar, browser toolbar and navigation bar.
 */
const phone = {
  screen: { width: 360, height: 740 },
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
  hasTouch: true,
};

export default defineConfig({
  testDir: 'e2e',
  webServer: {
    command: 'npm run dev',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
  use: { baseURL },
  // Autoplay must be allowed: the fake mic's and the app's AudioContext are created
  // without a user gesture and would otherwise stay suspended (silent).
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...phone,
        isMobile: true,
        launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
      },
    },
  ],
});
