import fc from 'fast-check';
import { expect, test } from 'vitest';

import { parseSemitonesInput } from './semitones';

test('rejects any element that is not an integer', () => {
  const junk = fc.string().filter((s) => !/^\s*\d+\s*$/.test(s) && !/[,-]/.test(s));
  fc.assert(
    fc.property(junk, (junk) => {
      expect(parseSemitonesInput(`5,${junk}`)).toContain('Invalid semitone');
    })
  );
});

test('parses range', () => {
  expect(parseSemitonesInput('1-10')).toEqual([{ from: 1, to: 10 }]);
});

test('parses list of ranges and semitones', () => {
  expect(parseSemitonesInput('12,11,2-3,10-12')).toEqual([
    12,
    11,
    { from: 2, to: 3 },
    { from: 10, to: 12 },
  ]);
});

test.each([
  ['3, 5', [3, 5]],
  ['3 ,5', [3, 5]],
  [' 3,5 ', [3, 5]],
  ['3\t,\t5', [3, 5]],
  ['1 - 5', [{ from: 1, to: 5 }]],
  [' 1-5 , 7 ', [{ from: 1, to: 5 }, 7]],
])('ignores whitespace in %j', (input, roster) => {
  expect(parseSemitonesInput(input)).toEqual(roster);
});

test.each([['3abc,5'], ['1.5,4']])('rejects trailing junk after a number in %s', (roster) => {
  expect(parseSemitonesInput(roster)).toContain('Invalid semitone');
});

test.each([['3-1'], ['3-3']])('requires range to grow from the left', (range) => {
  expect(parseSemitonesInput(range)).toBe('From should be lower than to!');
});

test.each([['a-1'], ['5,b,3']])('rejects non-number semitones', (roster) => {
  expect(parseSemitonesInput(roster)).toContain('Invalid semitone');
});

test('rejects negative semitones', () => {
  expect(parseSemitonesInput('5,-4,3')).toBe('Only positive semitones are supported!');
});
