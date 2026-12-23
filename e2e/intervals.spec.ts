import { Note } from 'tonal';

import { expect, test } from './fake-mic/fixture';
import { seedStorage, taskStorage } from './storage';
import { expectCount, prompt, startCounting } from './task';
import { expectFitsViewport } from './viewport';

// `mic` installs the fake microphone, so it must exist before navigation.
test.beforeEach(async ({ page, mic: _mic }) => {
  await seedStorage(page, taskStorage);
  await page.goto('#/intervals');
  await expectFitsViewport(page);
});

test('answering both notes counts the interval and shows a new one', async ({ page, mic }) => {
  await startCounting(page);
  await expect(prompt(page)).toHaveText(/^[A-G][#b]?\d \+\w+ \(1\)$/);
  const [from, interval] = (await prompt(page).innerText()).split(' ');
  const to = Note.transpose(from, interval.slice(1));

  await mic.sing(from);
  await expect(prompt(page)).toHaveText(`${from} ${interval} (2)`);
  await expectFitsViewport(page);

  await mic.silence();
  await mic.sing(to);

  await expectCount(page, 1);
  await expect(prompt(page)).toHaveText(/\(1\)$/);
  await expectFitsViewport(page);
});
