import { Interval, IntervalType, Range, Note as TonalNote } from 'tonal';

import type { Notation } from '@/hooks/settings';

import { trimDecimal } from './math';

export enum Alteration {
  Flat = 0,
  Sharp,
  None,
}

export function noteFromFrequency(frequency: number, alteration: Alteration): string {
  return alteration === Alteration.Flat
    ? TonalNote.fromFreq(frequency)
    : TonalNote.fromFreqSharps(frequency);
}

export function nextNote(note: string): string {
  return TonalNote.transpose(note, 'm2');
}

export function frequencyDiff(from: string, to: string): number {
  const fromNote = TonalNote.get(from);
  const toNote = TonalNote.get(to);
  const diff = toNote.freq! - fromNote.freq!;
  return Math.round(diff * 100) / 100;
}

export function getAlteration(note: string): Alteration {
  return note.includes('b')
    ? Alteration.Flat
    : note.includes('#')
      ? Alteration.Sharp
      : Alteration.None;
}

export function isAltered(note: string): boolean {
  return getAlteration(note) !== Alteration.None;
}

/** Spelling for a captured note: follows the expected note, then the previous one, else sharps. */
export function captureAlteration(expectedNote?: string, previousNote?: string): Alteration {
  const reference = [expectedNote, previousNote].find((note) => note && isAltered(note));
  return reference ? getAlteration(reference) : Alteration.Sharp;
}

/** Signed deviation of a captured frequency from the expected note (e.g. '+1.5'), or '' when there's none. */
export function frequencyHint(frequency: number | null, expectedNote?: string): string {
  const expected = expectedNote && getFrequency(expectedNote);
  const diff = frequency && expected ? trimDecimal(frequency - expected) : 0;
  if (diff === 0) {
    return '';
  }
  return diff < 0 ? `${diff}` : `+${diff}`;
}

export function randomAlteration(random: () => number = Math.random): Alteration {
  return Math.round(random());
}

export function arrayRosterFromRange(
  from: string,
  to: string,
  opts: { alteration?: Alteration } = {}
): string[] {
  const alteration =
    opts.alteration ??
    (isAltered(from)
      ? getAlteration(from)
      : isAltered(to)
        ? getAlteration(to)
        : randomAlteration());
  const tonalOpts = alteration === Alteration.Sharp ? { sharps: true } : {};
  return Range.chromatic([from, to], tonalOpts);
}

export type Pair = { from: string; to: string };
export enum IntervalState {
  From = 0,
  To,
}

export type IntervalDirection = 'Up' | 'Down' | 'Both';

export function enumerateIntervals(
  notes: string[],
  semitones: number[],
  direction: IntervalDirection = 'Up'
): Pair[] {
  return notes.flatMap((from) => {
    return notes
      .map((to) => ({ from, to }))
      .filter((pair) => {
        const ss = tonalInterval(pair).semitones;
        return matchesDirection(ss, direction) && semitones.includes(Math.abs(ss));
      });
  });
}

function matchesDirection(semitones: number, direction: IntervalDirection): boolean {
  switch (direction) {
    case 'Up':
      return semitones > 0;
    case 'Down':
      return semitones < 0;
    case 'Both':
      return semitones !== 0;
  }
}

function tonalInterval({ from, to }: Pair): IntervalType {
  return Interval.get(Interval.distance(from, to));
}

export function toInterval(pair: Pair): string {
  const interval = tonalInterval(pair);
  const sign = interval.dir === -1 ? '−' : '+';
  return `${sign}${interval.q}${Math.abs(interval.num)}`;
}

const fixedDoMapping: { [key: string]: string } = {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Si',
};

const alterationsMapping: { [key: string]: string } = {
  b: '♭',
  '#': '♯',
};

export function toFixedDo(note: string): string {
  const key = Object.keys(fixedDoMapping).find((key) => note.startsWith(key))!;
  const result = note.replace(key, fixedDoMapping[key]);
  return Object.keys(alterationsMapping).reduce(
    (note, alt) => note.replace(alt, alterationsMapping[alt]),
    result
  );
}

export function notePrompt(note: string, notation: Notation): string {
  return notation === 'SPN' ? note : toFixedDo(note);
}

/** The interval prompt, e.g. `C4 +M3 (1)`: start note, interval and the step being asked. */
export function intervalPrompt(pair: Pair, state: IntervalState, notation: Notation): string {
  const note = notePrompt(pair.from, notation);
  const interval = toInterval(pair);
  const index = state === IntervalState.From ? 1 : 2;
  return note && interval ? `${note} ${interval} (${index})` : '';
}

/** Moves the task on when the captured note is the expected one for the current step. */
export function advanceInterval(
  state: IntervalState,
  pair: Pair,
  actual: string
): { state: IntervalState; completed: boolean } {
  if (state === IntervalState.From && pair.from === actual) {
    return { state: IntervalState.To, completed: false };
  }
  if (state === IntervalState.To && pair.to === actual) {
    return { state: IntervalState.From, completed: true };
  }
  return { state, completed: false };
}

export function getMidi(note: string): number | null {
  return TonalNote.get(note).midi;
}

const middleCMidi = 60;

export type StaffClef = 'bass' | 'treble';

/** Notes below middle C go on the bass clef, the rest on the treble clef. */
export function clefForNote(note: string): StaffClef {
  const midi = getMidi(note);
  if (midi === null) {
    throw Error(`Invalid note '${note}'`);
  }
  return midi < middleCMidi ? 'bass' : 'treble';
}

export function getFrequency(note: string): number | null {
  return TonalNote.get(note).freq;
}

export function isSameNote(noteA: string, noteB: string): boolean {
  return getFrequency(noteA) === getFrequency(noteB);
}
