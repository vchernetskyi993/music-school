import { expect, test } from '@playwright/test';

test('staff has no empty space above or below the notation', async ({ page }) => {
  await page.goto('#/notes/staff');
  const svg = page.getByRole('img', { name: /on musical staff$/ }).locator('svg');
  await expect(svg).toBeVisible();

  const { box, viewBox } = await svg.evaluate((element: SVGSVGElement) => {
    const { width, height } = element.getBoundingClientRect();
    const { baseVal } = element.viewBox;
    return { box: { width, height }, viewBox: { width: baseVal.width, height: baseVal.height } };
  });

  // A box taller than the cropped viewBox's aspect ratio letterboxes the notation.
  const expectedHeight = (box.width * viewBox.height) / viewBox.width;
  expect(box.height).toBeCloseTo(expectedHeight, 0);
});
