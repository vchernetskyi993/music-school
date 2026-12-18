import { expect, Page } from '@playwright/test';

/** The text prompt of the current task (Text tab, Intervals). */
export function prompt(page: Page) {
  return page.getByRole('region', { name: 'Prompt' }).getByRole('heading');
}

export async function expectCount(page: Page, count: number) {
  const total = page.getByRole('group', { name: 'Counter' }).getByRole('heading');
  await expect(total).toHaveText(String(count));
}

/** The counter starts paused; the seeded `counter: true` only shows it. */
export async function startCounting(page: Page) {
  await page.getByRole('button', { name: 'Start counting' }).click();
}
