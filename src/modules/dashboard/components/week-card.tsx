import { Box, Group, Stack, Text } from '@mantine/core';
import dayjs from 'dayjs';
import { formatCount, pluralize } from '../constants';
import styles from '../dashboard.module.css';
import type { TodayVisits, WeekDay } from '../types';
import { SectionCard } from './section-card';
import { Swatch } from './swatch';

type Props = { today: TodayVisits; week: WeekDay[] };

const IN_PERSON = 'var(--overview-violet)';
const TELEMEDICINE = 'var(--overview-violet-soft)';

const todaySummary = ({ total, remaining, telemedicine, cancelled }: TodayVisits) =>
  [
    total > 0 && `впереди ${formatCount(remaining)}`,
    telemedicine > 0 && `онлайн ${formatCount(telemedicine)}`,
    cancelled > 0 && `отменено ${formatCount(cancelled)}`,
  ]
    .filter(Boolean)
    .join(' · ');

const Bar = ({ value, max, color }: { value: number; max: number; color: string }) =>
  value > 0 && (
    <Box component="span" w={`${(value / max) * 100}%`} __vars={{ '--swatch-color': color }} />
  );

/** What the clinic has booked for today and the six days after it, cancelled visits left out. */
export const WeekCard = ({ today, week }: Props) => {
  const max = Math.max(...week.map((day) => day.inPerson + day.telemedicine), 1);
  const summary = todaySummary(today);

  return (
    <SectionCard title="Ближайшие приёмы">
      <Stack gap={2}>
        <Text fw={700} size="xl" lh={1.2}>
          Сегодня {formatCount(today.total)}{' '}
          {pluralize(today.total, ['приём', 'приёма', 'приёмов'])}
        </Text>
        {summary && (
          <Text size="sm" c="dimmed">
            {summary}
          </Text>
        )}
      </Stack>
      <Stack gap="xs">
        {week.map(({ date, inPerson, telemedicine }, index) => {
          const total = inPerson + telemedicine;

          return (
            <div key={date} className={styles.weekRow}>
              <Text size="sm" c={index === 0 ? undefined : 'dimmed'} fw={index === 0 ? 600 : 400}>
                {index === 0 ? 'Сегодня' : dayjs(date).format('dd, D MMM')}
              </Text>
              <div
                className={styles.weekBar}
                title={`Очно ${inPerson}, онлайн ${telemedicine}`}
              >
                <Bar value={inPerson} max={max} color={IN_PERSON} />
                <Bar value={telemedicine} max={max} color={TELEMEDICINE} />
              </div>
              <Text
                size="sm"
                ta="right"
                fw={total > 0 ? 600 : 400}
                c={total > 0 ? undefined : 'dimmed'}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {formatCount(total)}
              </Text>
            </div>
          );
        })}
      </Stack>
      <Group gap="md">
        <Group gap={6}>
          <Swatch color={IN_PERSON} />
          <Text size="xs" c="dimmed">
            Очно
          </Text>
        </Group>
        <Group gap={6}>
          <Swatch color={TELEMEDICINE} />
          <Text size="xs" c="dimmed">
            Онлайн
          </Text>
        </Group>
      </Group>
    </SectionCard>
  );
};
