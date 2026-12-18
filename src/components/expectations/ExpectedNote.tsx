import { useSettings } from '@/hooks/settings';
import { notePrompt } from '@/utils/music';

import { ExpectedText } from './ExpectedText';

export function ExpectedNote({ note }: { note: string }) {
  const settings = useSettings();
  return <ExpectedText text={notePrompt(note, settings.notation)} />;
}
