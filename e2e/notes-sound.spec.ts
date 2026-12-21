import type { Page } from '@playwright/test';

import { expect, test } from './fake-mic/fixture';
import { stubSamples } from './samples';
import { seedStorage, taskStorage } from './storage';
import { countTotal, startCounting } from './task';
import { expectFitsViewport } from './viewport';

// `mic` installs the fake microphone, so it must exist before navigation.
test.beforeEach(async ({ page, mic: _mic }) => {
  await stubSamples(page);
  await seedStorage(page, { ...taskStorage, 'note-roster': 'C4,D4' });
  await page.goto('#/notes/sound');
});

test('the play button replaces the loader once samples load', async ({ page }) => {
  await expect(playButton(page)).toBeEnabled();
  await expect(prompt(page).getByRole('status', { name: 'Loading sound' })).toHaveCount(0);
  await expectFitsViewport(page);
});

test('the play button is disabled while the note plays', async ({ page }) => {
  await playButton(page).click();

  await expect(playButton(page)).toBeDisabled();
  await expect(playButton(page)).toBeEnabled();
});

test('answering by ear counts it and plays the next note', async ({ page, mic }) => {
  await expect(playButton(page)).toBeEnabled();
  await startCounting(page);

  // The prompt is hidden, so sing both notes: whichever was asked, D4 answers the last prompt.
  await mic.sing('C4');
  await expect(page.getByText('C4', { exact: true })).toBeVisible();
  await mic.silence();
  await expect(page.getByRole('status', { name: 'Listening' })).toBeVisible();
  await mic.sing('D4');

  // The next prompt plays without a tap.
  await expect(playButton(page)).toBeDisabled();
  await expect(countTotal(page)).toHaveText(/^[12]$/);
  await expectFitsViewport(page);
});

function prompt(page: Page) {
  return page.getByRole('region', { name: 'Prompt' });
}

function playButton(page: Page) {
  return prompt(page).getByRole('button', { name: 'Play note' });
}
