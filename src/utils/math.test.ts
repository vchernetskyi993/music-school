import fc from 'fast-check';
import { expect, test } from 'vitest';

import { median } from './math';

test('calculate median for even array', () => {
  expect(median([1, 4, 7, 9])).toBe(5.5);
});

test('calculate median for odd array', () => {
  expect(median([5, 3, 1, 8, 90])).toBe(5);
});

test('rejects empty array', () => {
  expect(() => median([])).toThrow("Array can't be empty!'");
});

const numbers = fc.array(fc.integer({ min: -1000, max: 1000 }), { minLength: 1 });

test('median does not depend on order', () => {
  const withShuffled = numbers.chain((a) =>
    fc.tuple(fc.constant(a), fc.shuffledSubarray(a, { minLength: a.length }))
  );
  fc.assert(
    fc.property(withShuffled, ([a, shuffled]) => {
      expect(median(shuffled)).toBe(median(a));
    })
  );
});

test('median lies between min and max', () => {
  fc.assert(
    fc.property(numbers, (a) => {
      const m = median(a);
      expect(m).toBeGreaterThanOrEqual(Math.min(...a));
      expect(m).toBeLessThanOrEqual(Math.max(...a));
    })
  );
});

test('median of odd-length array is one of its elements', () => {
  fc.assert(
    fc.property(
      numbers.filter((a) => a.length % 2 === 1),
      (a) => {
        expect(a).toContain(median(a));
      }
    )
  );
});
