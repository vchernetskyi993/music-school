import type { Page } from '@playwright/test';

import { expect, test } from './fake-mic/fixture';
import { seedStorage, taskStorage } from './storage';
import { expectCount, startCounting } from './task';
import { expectFitsViewport } from './viewport';

const staffLabel = /^Expected note (\S+) on musical staff$/;

// `mic` installs the fake microphone, so it must exist before navigation.
test.beforeEach(async ({ page, mic: _mic }) => {
  await seedStorage(page, taskStorage);
  await page.goto('#/notes/staff');
  await expect(staff(page).locator('svg')).toBeVisible();
  await expectFitsViewport(page);
});

test('staff has no empty space above or below the notation', async ({ page }) => {
  const svg = staff(page).locator('svg');

  const { box, viewBox } = await svg.evaluate((element: SVGSVGElement) => {
    const { width, height } = element.getBoundingClientRect();
    const { baseVal } = element.viewBox;
    return { box: { width, height }, viewBox: { width: baseVal.width, height: baseVal.height } };
  });

  // A box taller than the cropped viewBox's aspect ratio letterboxes the notation.
  const expectedHeight = (box.width * viewBox.height) / viewBox.width;
  expect(box.height).toBeCloseTo(expectedHeight, 0);
});

test('answering from the staff counts it and shows a new note', async ({ page, mic }) => {
  await startCounting(page);
  const note = await expectedNote(page);
  expect(note).toMatch(/^[CDE]4$/);
  const svg = await staff(page).locator('svg').elementHandle();

  await mic.sing(note);

  await expectCount(page, 1);
  await expect(
    page.getByRole('img', { name: `Expected note ${note} on musical staff` })
  ).toHaveCount(0);
  const nextNote = await expectedNote(page);
  expect(nextNote).toMatch(/^[CDE]4$/);
  expect(nextNote).not.toBe(note);
  // The staff is drawn again for the new note, not just relabelled.
  await expect(staff(page).locator('svg')).toBeVisible();
  await expect.poll(() => svg!.evaluate((element) => element.isConnected)).toBe(false);
  await expectFitsViewport(page);
});

function staff(page: Page) {
  return page.getByRole('img', { name: staffLabel });
}

async function expectedNote(page: Page): Promise<string> {
  const label = await staff(page).getAttribute('aria-label');
  return label!.match(staffLabel)![1];
}
