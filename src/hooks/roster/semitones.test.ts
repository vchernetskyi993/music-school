import fc from 'fast-check';
import { expect, test } from 'vitest';

import { parseSemitonesInput, randomIntervalFromRoster } from './semitones';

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

// One octave of sharps and naturals, so name equality is pitch equality.
const octave = ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4'];
const allSemitones = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const rosterWithPrevious = fc
  .uniqueArray(fc.constantFrom(...octave), { minLength: 3 })
  .chain((roster) =>
    fc.tuple(
      fc.constant(roster),
      fc
        .uniqueArray(fc.constantFrom(...roster), { minLength: 2, maxLength: 2 })
        .map(([from, to]) => ({ from, to }))
    )
  );
const direction = fc.constantFrom('Up' as const, 'Down' as const, 'Both' as const);
const randomValues = fc.array(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true }), {
  minLength: 1,
});

/** Replays `values` in a loop, so fast-check controls every draw. */
function cycle(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length];
}

test('next interval never starts on the last note of the previous one', () => {
  fc.assert(
    fc.property(
      rosterWithPrevious,
      direction,
      randomValues,
      ([roster, previous], direction, values) => {
        const next = randomIntervalFromRoster(
          roster,
          allSemitones,
          previous,
          direction,
          cycle(values)
        );
        expect(roster).toContain(next.from);
        expect(next.from).not.toBe(previous.to);
      }
    )
  );
});

test('next interval does not start on the note just sung', () => {
  const next = randomIntervalFromRoster(
    ['C4', 'F#4', 'F4'],
    allSemitones,
    { from: 'F#4', to: 'C4' },
    'Up',
    () => 0
  );
  expect(next).toEqual({ from: 'F4', to: 'F#4' });
});

test('repeats the previous interval rather than start on the note just sung', () => {
  const next = randomIntervalFromRoster(
    ['E2', 'B2', 'F#3'],
    [7],
    { from: 'E2', to: 'B2' },
    'Up',
    () => 0.9
  );
  expect(next).toEqual({ from: 'E2', to: 'B2' });
});

// Only C4 starts an interval (E4 -> G4 is 3 semitones), and the previous one, from before a
// direction change, ended on C4.
test('starts on the note just sung when every interval starts there', () => {
  const next = randomIntervalFromRoster(
    ['C4', 'E4', 'G4'],
    [4, 7],
    { from: 'E4', to: 'C4' },
    'Up',
    () => 0
  );
  expect(next).toEqual({ from: 'C4', to: 'E4' });
});
