import { Page } from '@playwright/test';

const silentMp3 = new URL('./fixtures/silent.mp3', import.meta.url).pathname;

/** Serves a short silent MP3 for every piano sample, so tests never hit the CDN. */
export async function stubSamples(page: Page) {
  await page.route('https://cdn.jsdelivr.net/npm/@audio-samples/**', (route) =>
    route.fulfill({ path: silentMp3, contentType: 'audio/mpeg' })
  );
}
