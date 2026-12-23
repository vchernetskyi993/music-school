import { expect, test } from 'vitest';

import {
  Alteration,
  captureAlteration,
  clefForNote,
  enumerateIntervals,
  frequencyDiff,
  frequencyHint,
  advanceInterval,
  intervalPrompt,
  IntervalState,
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

test.each([
  [{ from: 'C4', to: 'E4' }, IntervalState.From, 'SPN', 'C4 +M3 (1)'],
  [{ from: 'C4', to: 'E4' }, IntervalState.To, 'SPN', 'C4 +M3 (2)'],
  [{ from: 'E4', to: 'C4' }, IntervalState.From, 'SPN', 'E4 −M3 (1)'],
  [{ from: 'F#3', to: 'A3' }, IntervalState.From, 'Fixed Do', 'Fa♯3 +m3 (1)'],
] as const)('interval prompt for %j, %i, %s', (pair, state, notation, expected) => {
  expect(intervalPrompt(pair, state, notation)).toBe(expected);
});

const majorThird = { from: 'C4', to: 'E4' };

test('interval moves to the second step when the start note is captured', () => {
  expect(advanceInterval(IntervalState.From, majorThird, 'C4')).toEqual({
    state: IntervalState.To,
    completed: false,
  });
});

test('interval completes when the end note is captured on the second step', () => {
  expect(advanceInterval(IntervalState.To, majorThird, 'E4')).toEqual({
    state: IntervalState.From,
    completed: true,
  });
});

test.each([
  [IntervalState.From, 'E4'],
  [IntervalState.From, 'D4'],
  [IntervalState.To, 'C4'],
  [IntervalState.To, ''],
])('interval ignores a note other than the expected one (step %i, %s)', (state, actual) => {
  expect(advanceInterval(state, majorThird, actual)).toEqual({ state, completed: false });
});
