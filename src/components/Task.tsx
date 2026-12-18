import { Divider, Group, Stack } from '@mantine/core';
import { ReactNode } from 'react';

import { ICounter } from '@/hooks/counter';
import { useSettings } from '@/hooks/settings';

import { CapturedNote } from './CapturedNote';
import { Counter } from './Counter';
import { Settings, SettingsConf } from './Settings';

export function Task({
  expectedNote,
  previousNote,
  settingsConf,
  setActual,
  expectation,
  counter,
}: {
  expectedNote: string;
  previousNote?: string;
  settingsConf: SettingsConf;
  setActual: (note: string) => void;
  expectation: ReactNode;
  counter: ICounter;
}) {
  const settings = useSettings();

  return (
    <Stack gap="md" m="sm">
      <Settings {...settingsConf} />
      <Group justify="center" role="region" aria-label="Prompt">
        {expectation}
      </Group>
      <Divider size="md" />
      <CapturedNote setNote={setActual} expectedNote={expectedNote} previousNote={previousNote} />
      {settings.counter && <Counter counter={counter} />}
    </Stack>
  );
}
