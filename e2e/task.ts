import { expect, Page } from '@playwright/test';

/** The text prompt of the current task (Text tab, Intervals). */
export function prompt(page: Page) {
  return page.getByRole('region', { name: 'Prompt' }).getByRole('heading');
}

/** The number of answers shown in the counter. */
export function countTotal(page: Page) {
  return page.getByRole('group', { name: 'Counter' }).getByRole('heading');
}

export async function expectCount(page: Page, count: number) {
  await expect(countTotal(page)).toHaveText(String(count));
}

/** The counter starts paused; the seeded `counter: true` only shows it. */
export async function startCounting(page: Page) {
  await page.getByRole('button', { name: 'Start counting' }).click();
}
