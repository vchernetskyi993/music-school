import {
  Button,
  Checkbox,
  Group,
  Input,
  Popover,
  SegmentedControl,
  Select,
  Stack,
} from '@mantine/core';
import { IconSettings } from '@tabler/icons-react';

import { useIntervalDirection, useSemitoneRoster } from '@/hooks/roster/semitones';
import { Notation, useMutableSettings } from '@/hooks/settings';
import { IntervalDirection } from '@/utils/music';

import { NoteRoster } from './roster/NoteRoster';
import { SemitoneRoster } from './roster/SemitoneRoster';

export type SettingsConf = { notation: boolean; intervals?: boolean };

export function Settings({ notation, intervals }: SettingsConf) {
  const [settings, setSettings] = useMutableSettings();
  const semitones = useSemitoneRoster();
  const [direction, setDirection] = useIntervalDirection();
  return (
    <Group justify="center">
      <Popover>
        <Popover.Target>
          <Button size="lg" variant="transparent" leftSection={<IconSettings />}>
            Settings
          </Button>
        </Popover.Target>
        <Popover.Dropdown>
          <Stack>
            <NoteRoster semitones={semitones} direction={direction} />
            {intervals && <SemitoneRoster />}
            {intervals && (
              <Input.Wrapper label="Direction">
                <SegmentedControl<IntervalDirection>
                  fullWidth
                  value={direction}
                  data={['Up', 'Down', 'Both']}
                  onChange={setDirection}
                />
              </Input.Wrapper>
            )}
            <Checkbox
              checked={settings.hint}
              onChange={(e) => setSettings({ ...settings, hint: e.currentTarget.checked })}
              label="Frequency Hint"
            />
            <Checkbox
              checked={settings.counter}
              onChange={(e) => setSettings({ ...settings, counter: e.currentTarget.checked })}
              label="Counter"
            />
            {notation && (
              <Select<Notation>
                label="Notation"
                value={settings.notation}
                data={['SPN', 'Fixed Do']}
                onChange={(value) => setSettings({ ...settings, notation: value! })}
              />
            )}
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
