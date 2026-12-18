import fc from 'fast-check';
import { expect, test } from 'vitest';

import { parseNotesInput, randomNoteFromRoster } from './notes';

test.each([
  ['C#4,Db5', ['C#4', 'Db5']],
  ['Bb2-Eb3', [{ from: 'Bb2', to: 'Eb3' }]],
  ['E2,G2,A2-C3', ['E2', 'G2', { from: 'A2', to: 'C3' }]],
])('parses %j', (input, roster) => {
  expect(parseNotesInput(input)).toEqual(roster);
});

test.each([
  ['C4, D4', ['C4', 'D4']],
  ['C4 ,D4', ['C4', 'D4']],
  [' C4,D4 ', ['C4', 'D4']],
  ['C4\t,\tD4', ['C4', 'D4']],
  ['C4 - E4', [{ from: 'C4', to: 'E4' }]],
  [' C4-E4 , G4 ', [{ from: 'C4', to: 'E4' }, 'G4']],
])('ignores whitespace in %j', (input, roster) => {
  expect(parseNotesInput(input)).toEqual(roster);
});

test('rejects ranges above the supported playback range', () => {
  expect(parseNotesInput('E2-E12')).toBe("Unsupported note 'E12'");
});

test('allows notes within the supported playback range', () => {
  expect(parseNotesInput('A0,C4,C8')).toEqual(['A0', 'C4', 'C8']);
});

test.each([['F2-E2'], ['E2-E2']])('requires range to grow from the left note', (range) => {
  expect(parseNotesInput(range)).toBe('From should be lower than to!');
});

test('rejects single note', () => {
  expect(parseNotesInput('E2')).toBe('At least 2 notes are required!');
});

test('rejects duplicate notes', () => {
  expect(parseNotesInput('E2,Fb2')).toBe('At least 2 notes are required!');
});

test.each([['E2,F#2'], ['E2,F#2,G3'], ['E2-F2']])('rejects less than 2 intervals', (roster) => {
  expect(parseNotesInput(roster, { semitones: [2, 12] })).toBe(
    'At least two valid intervals are required!'
  );
});

test('counts intervals in both directions', () => {
  expect(parseNotesInput('E2,F#2', { semitones: [2], direction: 'Both' })).toEqual(['E2', 'F#2']);
});

// Sharps and naturals only, so name equality is pitch equality.
const pool = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].flatMap((name) => [
  `${name}4`,
  `${name}5`,
]);
const rosterWithPrevious = fc
  .uniqueArray(fc.constantFrom(...pool), { minLength: 2 })
  .chain((roster) => fc.tuple(fc.constant(roster), fc.constantFrom(...roster)));
const randomValues = fc.array(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true }), {
  minLength: 1,
});

/** Replays `values` in a loop, so fast-check controls every draw. */
function cycle(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length];
}

test('random note is from the roster', () => {
  fc.assert(
    fc.property(rosterWithPrevious, randomValues, ([roster, previous], values) => {
      expect(roster).toContain(randomNoteFromRoster(roster, previous, cycle(values)));
    })
  );
});

test('random note differs from the previous one', () => {
  fc.assert(
    fc.property(rosterWithPrevious, randomValues, ([roster, previous], values) => {
      expect(randomNoteFromRoster(roster, previous, cycle(values))).not.toBe(previous);
    })
  );
});

// Candidates are C4, (C#4|Db4), D4, E4 once the previous note is dropped; 0.4 picks the second.
test.each([
  ['Eb4', 'Db4'],
  ['D#4', 'C#4'],
])('random note after %s keeps its spelling: %s', (previous, note) => {
  expect(randomNoteFromRoster([{ from: 'C4', to: 'E4' }], previous, () => 0.4)).toBe(note);
});
