import { test as base, expect, Page } from '@playwright/test';
import { Note } from 'tonal';

import { installFakeMic } from './browser';

export class Mic {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async sing(note: string) {
    const frequency = Note.freq(note);
    if (frequency === null) {
      throw new Error(`Unknown note: ${note}`);
    }
    await this.page.evaluate((f) => window.__fakeMic.tone(f), frequency);
  }

  async silence() {
    await this.page.evaluate(() => window.__fakeMic.silence());
  }
}

export const test = base.extend<{ mic: Mic }>({
  mic: async ({ page }, provide) => {
    await page.addInitScript(installFakeMic);
    await provide(new Mic(page));
  },
});

export { expect };
