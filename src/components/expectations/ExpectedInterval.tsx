import { useSettings } from '@/hooks/settings';
import { intervalPrompt, IntervalState, Pair } from '@/utils/music';

import { ExpectedText } from './ExpectedText';

export function ExpectedInterval({ notes, state }: { notes: Pair; state: IntervalState }) {
  const settings = useSettings();
  return <ExpectedText text={intervalPrompt(notes, state, settings.notation)} />;
}
