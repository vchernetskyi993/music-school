import { useEffect, useState } from 'react';

import { ExpectedInterval } from '@/components/expectations/ExpectedInterval';
import { Task } from '@/components/Task';
import { useCounter } from '@/hooks/counter';
import { useNoteRoster } from '@/hooks/roster/notes';
import {
  randomIntervalFromRoster,
  useIntervalDirection,
  useSemitoneRoster,
} from '@/hooks/roster/semitones';
import { advanceInterval, IntervalState } from '@/utils/music';

export function Intervals() {
  const roster = useNoteRoster();
  const semitones = useSemitoneRoster();
  const [direction] = useIntervalDirection();
  const [interval, setInterval] = useState(() =>
    randomIntervalFromRoster(roster, semitones, undefined, direction)
  );
  const [state, setState] = useState(() => IntervalState.From);
  const [previousNote, setPreviousNote] = useState<string>();
  const [actual, setActual] = useState('');
  const counter = useCounter();

  const refresh = () => {
    setState(IntervalState.From);
    setPreviousNote(state === IntervalState.From ? interval.from : interval.to);
    setInterval(randomIntervalFromRoster(roster, semitones, interval, direction));
  };

  useEffect(refresh, [roster, semitones, direction]);
  useEffect(() => {
    const step = advanceInterval(state, interval, actual);
    if (step.completed) {
      counter.increment();
      refresh();
    } else if (step.state !== state) {
      setState(step.state);
      setPreviousNote(interval.from);
    }
  }, [actual, interval]);
  return (
    <Task
      expectedNote={state === IntervalState.From ? interval.from : interval.to}
      previousNote={previousNote}
      settingsConf={{ notation: true, intervals: true }}
      setActual={setActual}
      expectation={<ExpectedInterval notes={interval} state={state} />}
      counter={counter}
    />
  );
}
