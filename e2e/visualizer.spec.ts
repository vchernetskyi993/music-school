import { expect, test } from './fake-mic/fixture';

test('captured note is shown', async ({ page, mic }) => {
  await page.goto('#/visualize');
  await mic.sing('A4');
  await expect(page.getByText('A4', { exact: true })).toBeVisible();
  // pitchy's estimate is close to, but not exactly, 440Hz.
  await expect(page.getByText(/^44\d(\.\d+)?Hz$/)).toBeVisible();
});
