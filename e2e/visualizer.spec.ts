import { expect, test } from './fake-mic/fixture';
import { expectFitsViewport } from './viewport';

// `mic` installs the fake microphone, so it must exist before navigation.
test.beforeEach(async ({ page, mic: _mic }) => {
  await page.goto('#/visualize');
  await expectFitsViewport(page);
});

test('captured note is shown', async ({ page, mic }) => {
  await mic.sing('A4');
  await expect(page.getByText('A4', { exact: true })).toBeVisible();
  // pitchy's estimate is close to, but not exactly, 440Hz.
  await expect(page.getByText(/^44\d(\.\d+)?Hz$/)).toBeVisible();
});

test('note follows the input', async ({ page, mic }) => {
  await mic.sing('A4');
  await expect(page.getByText('A4', { exact: true })).toBeVisible();
  await mic.sing('C5');
  await expect(page.getByText('C5', { exact: true })).toBeVisible();
  await expect(page.getByText('A4', { exact: true })).toBeHidden();
});

test('silence shows the waiting loader', async ({ page, mic }) => {
  const loader = page.getByRole('status', { name: 'Listening' });
  await mic.sing('A4');
  await expect(page.getByText('A4', { exact: true })).toBeVisible();
  await expect(loader).toBeHidden();
  await mic.silence();
  await expect(page.getByText('A4', { exact: true })).toBeHidden();
  await expect(loader).toBeVisible();
});
