import { expect, test } from './fake-mic/fixture';
import { seedStorage, taskStorage } from './storage';
import { expectCount, prompt, startCounting } from './task';
import { expectFitsViewport } from './viewport';

// `mic` installs the fake microphone, so it must exist before navigation.
test.beforeEach(async ({ page, mic: _mic }) => {
  await seedStorage(page, taskStorage);
  await page.goto('#/notes/text');
  await expectFitsViewport(page);
});

test('answering the prompt counts it and shows a new one', async ({ page, mic }) => {
  await startCounting(page);
  await expect(prompt(page)).toHaveText(/^[CDE]4$/);
  const note = await prompt(page).innerText();

  await mic.sing(note);

  await expectCount(page, 1);
  await expect(prompt(page)).not.toHaveText(note);
  await expectFitsViewport(page);
});
