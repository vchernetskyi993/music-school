import { expect, test } from 'vitest';

import {
  Alteration,
  captureAlteration,
  clefForNote,
  enumerateIntervals,
  frequencyDiff,
  frequencyHint,
  IntervalDirection,
  nextNote,
  noteFromFrequency,
  notePrompt,
  toFixedDo,
  toInterval,
} from './music';

test.each([
  [440, Alteration.None, 'A4'],
  [446, Alteration.Sharp, 'A4'],
  [434, Alteration.Flat, 'A4'],
  [279, Alteration.Sharp, 'C#4'],
  [275, Alteration.Flat, 'Db4'],
  [277.18, Alteration.None, 'C#4'],
])('note from %s Hz with alteration %s is %s', (frequency, alteration, note) => {
  expect(noteFromFrequency(frequency, alteration)).toBe(note);
});

test('get next note', () => {
  expect(nextNote('E2')).toBe('F2');
});

test('calculate frequency difference', () => {
  expect(frequencyDiff('E2', 'F2')).toBe(4.9);
});

test.each<[string[], number[], IntervalDirection, [string, string][]]>([
  [
    ['E2', 'B2', 'F#3'],
    [7],
    'Up',
    [
      ['E2', 'B2'],
      ['B2', 'F#3'],
    ],
  ],
  [
    ['E2', 'B2', 'F#3'],
    [7],
    'Down',
    [
      ['B2', 'E2'],
      ['F#3', 'B2'],
    ],
  ],
  [
    ['E2', 'B2'],
    [7],
    'Both',
    [
      ['E2', 'B2'],
      ['B2', 'E2'],
    ],
  ],
])('enumerate intervals of %j by %j semitones going %s', (notes, semitones, direction, pairs) => {
  const actual = enumerateIntervals(notes, semitones, direction);
  expect(sortPairs(actual)).toEqual(sortPairs(pairs.map(([from, to]) => ({ from, to }))));
});

function sortPairs(pairs: { from: string; to: string }[]): string[] {
  return pairs.map(({ from, to }) => `${from}>${to}`).sort();
}

test.each([
  ['D3', 'G3', '+P4'],
  ['G3', 'D3', '−P4'],
  ['G2', 'D3', '+P5'],
  ['E2', 'F2', '+m2'],
  ['C4', 'C3', '−P8'],
])('format interval %s -> %s as %s', (from, to, expected) => {
  expect(toInterval({ from, to })).toBe(expected);
});

test.each([
  ['Db4', 'C#4', Alteration.Flat],
  ['C4', 'C#4', Alteration.Sharp],
  ['C4', 'Eb4', Alteration.Flat],
  [undefined, 'Eb4', Alteration.Flat],
  ['C4', 'D4', Alteration.Sharp],
  [undefined, undefined, Alteration.Sharp],
])('capture alteration for expected %s after %s', (expected, previous, alteration) => {
  expect(captureAlteration(expected, previous)).toBe(alteration);
});

test.each([
  [442.5, 'A4', '+2.5'],
  [437.123, 'A4', '-2.88'],
  [440, 'A4', ''],
  [null, 'A4', ''],
  [440, undefined, ''],
  [440, '', ''],
])('frequency hint for %s Hz against %s', (frequency, expected, hint) => {
  expect(frequencyHint(frequency, expected)).toBe(hint);
});

test.each([
  ['C4', 'Do4'],
  ['F#3', 'Fa♯3'],
  ['Bb2', 'Si♭2'],
])('%s in Fixed Do is %s', (note, fixedDo) => {
  expect(toFixedDo(note)).toBe(fixedDo);
});

test.each([
  ['C#4', 'SPN', 'C#4'],
  ['C#4', 'Fixed Do', 'Do♯4'],
] as const)('prompt for %s in %s is %s', (note, notation, prompt) => {
  expect(notePrompt(note, notation)).toBe(prompt);
});

test.each([
  ['B3', 'bass'],
  ['C4', 'treble'],
])('%s is written on the %s clef', (note, clef) => {
  expect(clefForNote(note)).toBe(clef);
});
