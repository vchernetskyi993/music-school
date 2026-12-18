import { Page } from '@playwright/test';

export type Storage = {
  settings?: { hint: boolean; counter: boolean; notation: 'SPN' | 'Fixed Do' };
  'note-roster'?: string;
  'semitone-roster'?: string;
  'interval-direction'?: 'Up' | 'Down' | 'Both';
};

/** Shown counter and a roster without accidentals, so the captured spelling matches the prompt. */
export const taskStorage: Storage = {
  settings: { hint: false, counter: true, notation: 'SPN' },
  'note-roster': 'C4,D4,E4',
};

/**
 * Seeds localStorage before the app loads. Keys the app has already written are kept,
 * so changes made in the test survive a reload.
 */
export async function seedStorage(page: Page, storage: Storage) {
  await page.addInitScript((entries) => {
    for (const [key, value] of entries) {
      if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, JSON.stringify(value));
      }
    }
  }, Object.entries(storage));
}
