import { expect, test } from 'vitest';

import {
  Alteration,
  captureAlteration,
  enumerateIntervals,
  frequencyDiff,
  frequencyHint,
  nextNote,
  toInterval,
} from './music';

const defaultSemitones = range(1, 12);

test('get next note', () => {
  expect(nextNote('E2')).toBe('F2');
});

test('calculate frequency difference', () => {
  expect(frequencyDiff('E2', 'F2')).toBe(4.9);
});

test('enumerate intervals', () => {
  const actual = enumerateIntervals(['E2', 'F2', 'F#2'], defaultSemitones);
  const expected = [
    { from: 'E2', to: 'F2' },
    { from: 'E2', to: 'F#2' },
    { from: 'F2', to: 'F#2' },
  ];

  expect(actual).toHaveLength(expected.length);
  expect(actual).toEqual(expect.arrayContaining(expected));
});

test('enumerate intervals for non consecutive notes', () => {
  const actual = enumerateIntervals(['E2', 'G2', 'B2', 'E3'], defaultSemitones);
  const expected = [
    { from: 'E2', to: 'G2' },
    { from: 'E2', to: 'B2' },
    { from: 'E2', to: 'E3' },
    { from: 'G2', to: 'B2' },
    { from: 'G2', to: 'E3' },
    { from: 'B2', to: 'E3' },
  ];

  expect(actual).toHaveLength(expected.length);
  expect(actual).toEqual(expect.arrayContaining(expected));
});

test('enumerate intervals limiting by semitones', () => {
  const actual = enumerateIntervals(['E2', 'B2', 'F#3'], [7]);
  const expected = [
    { from: 'E2', to: 'B2' },
    { from: 'B2', to: 'F#3' },
  ];
  expect(actual).toHaveLength(expected.length);
  expect(actual).toEqual(expect.arrayContaining(expected));
});

test('enumerate descending intervals', () => {
  const actual = enumerateIntervals(['E2', 'B2', 'F#3'], [7], 'Down');
  const expected = [
    { from: 'B2', to: 'E2' },
    { from: 'F#3', to: 'B2' },
  ];
  expect(actual).toHaveLength(expected.length);
  expect(actual).toEqual(expect.arrayContaining(expected));
});

test('enumerate intervals in both directions', () => {
  const actual = enumerateIntervals(['E2', 'B2'], [7], 'Both');
  const expected = [
    { from: 'E2', to: 'B2' },
    { from: 'B2', to: 'E2' },
  ];
  expect(actual).toHaveLength(expected.length);
  expect(actual).toEqual(expect.arrayContaining(expected));
});

test.each([
  ['D3', 'G3', '+P4'],
  ['G3', 'D3', '−P4'],
  ['G2', 'D3', '+P5'],
  ['E2', 'F2', '+m2'],
  ['C4', 'C3', '−P8'],
])('format interval %s -> %s as %s', (from, to, expected) => {
  expect(toInterval({ from, to })).toBe(expected);
});

function range(start: number, end: number) {
  return [...Array(1 + end - start).keys()].map((v) => start + v);
}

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
