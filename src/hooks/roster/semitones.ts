import { useLocalStorage } from '@mantine/hooks';
import { useMemo } from 'react';

import { randomInt } from '@/utils/math';
import {
  enumerateIntervals,
  getAlteration,
  IntervalDirection,
  isAltered,
  isSameNote,
  Pair,
  randomAlteration,
} from '@/utils/music';

import { parseInput, Element, Range, Roster, useRoster } from './common';
import { rosterAsArray as noteRosterAsArray } from './notes';

export function useSemitoneRoster(): number[] | null {
  const [roster] = useRosterInternal();
  return useMemo(() => (roster ? rosterAsArray(roster) : roster), [roster]);
}

export function useSemitonesInput(): [string, (input: string) => void] {
  const [_, input, setInput] = useRosterInternal();
  return [input, setInput];
}

export function useIntervalDirection(): [
  IntervalDirection,
  (direction: IntervalDirection) => void,
] {
  const [direction, setDirection] = useLocalStorage<IntervalDirection>({
    key: 'interval-direction',
    defaultValue: 'Up',
  });
  return [direction, setDirection];
}

export function parseSemitonesInput(input: string): Roster<number> | string {
  return parseInput(input, fromInput);
}

const emptyInterval = { from: '', to: '' };

export function randomIntervalFromRoster(
  notesRoster?: Roster<string> | null,
  semitones?: number[] | null,
  previous?: Pair,
  direction: IntervalDirection = 'Up',
  random: () => number = Math.random
): Pair {
  if (!notesRoster || !semitones) {
    return emptyInterval;
  }
  const alteration =
    previous && isAltered(previous.to) ? getAlteration(previous.to) : randomAlteration(random);
  const notes = noteRosterAsArray(notesRoster, { alteration });
  const intervals = enumerateIntervals(notes, semitones, direction);
  if (intervals.length === 0) {
    return emptyInterval;
  }
  return randomInterval(intervals, random, previous);
}

function randomInterval(intervals: Pair[], random: () => number, previous?: Pair): Pair {
  const freshNote = previous
    ? intervals.filter((interval) => !isSameNote(interval.from, previous.to))
    : intervals;
  const freshInterval = previous
    ? freshNote.filter((interval) => !isSameInterval(interval, previous))
    : freshNote;
  const candidates = [freshInterval, freshNote, intervals].find((group) => group.length > 0)!;
  return candidates[randomInt(0, candidates.length - 1, random)];
}

function isSameInterval(a: Pair, b: Pair): boolean {
  return isSameNote(a.from, b.from) && isSameNote(a.to, b.to);
}

function rosterAsArray(roster: Roster<number>): number[] {
  return roster.flatMap((e) => (typeof e === 'number' ? [e] : rangeAsArray(e)));
}

function rangeAsArray({ from: start, to: end }: Range<number>) {
  return [...Array(1 + end - start).keys()].map((v) => start + v);
}

const defaultRoster: Roster<number> = [{ from: 1, to: 12 }];

function useRosterInternal(): [Roster<number> | null, string, (input: string) => void] {
  return useRoster('semitone', defaultRoster, fromInput);
}

function fromInput(element: Element<string>): Element<number> | Error {
  return typeof element === 'string' ? parseSemitone(element) : parseRange(element);
}

function parseRange(range: Range<string>): Range<number> | Error {
  const from = parseSemitone(range.from);
  if (from instanceof Error) {
    return from;
  }
  const to = parseSemitone(range.to);
  if (to instanceof Error) {
    return to;
  }
  if (from >= to) {
    return new Error('From should be lower than to!');
  }
  return { from, to };
}

function parseSemitone(semitone: string): number | Error {
  if (!/^-?\d+$/.test(semitone)) {
    return new Error(`Invalid semitone '${semitone}'`);
  }
  const parsed = Number(semitone);
  if (parsed < 1) {
    return new Error('Only positive semitones are supported!');
  }
  return parsed;
}
