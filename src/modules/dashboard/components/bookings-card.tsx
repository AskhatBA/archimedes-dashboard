import { Group, Progress, SimpleGrid, Stack, Text } from '@mantine/core';
import { formatCount, shareOf } from '../constants';
import type { Bookings, DailyStats } from '../types';
import { DailyBars } from './daily-bars';
import { SectionCard } from './section-card';

type Props = { bookings: Bookings; daily: DailyStats[] };

const SERIES = [{ name: 'bookings', label: 'Записи', color: 'var(--overview-violet)' }];

export const BookingsCard = ({ bookings, daily }: Props) => {
  const shares = [
    { label: 'Онлайн', value: bookings.telemedicine },
    { label: 'Платные', value: bookings.paid },
    { label: 'Отменены', value: bookings.cancelled },
  ];

  return (
    <SectionCard
      title="Записи на приём по дням"
      description="По дате создания записи, а не самого приёма"
    >
      <DailyBars
        label="Записи на приём по дням"
        data={daily.map(({ date, bookings: count }) => ({ date, bookings: count }))}
        series={SERIES}
        format={formatCount}
        formatAxis={formatCount}
        empty="За этот период никто не записывался"
      />
      {bookings.current > 0 && (
        <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="lg">
          {shares.map(({ label, value }) => {
            const share = shareOf(value, bookings.current);

            return (
              <Stack key={label} gap={6}>
                <Group justify="space-between" gap="xs" wrap="nowrap">
                  <Text size="sm" c="dimmed">
                    {label}
                  </Text>
                  <Text size="sm" fw={600}>
                    {formatCount(value)}{' '}
                    <Text span size="sm" c="dimmed" fw={400}>
                      {share}%
                    </Text>
                  </Text>
                </Group>
                <Progress
                  value={share}
                  color="var(--overview-violet)"
                  bg="var(--overview-track)"
                  size="sm"
                  aria-label={`${label}: ${share}%`}
                />
              </Stack>
            );
          })}
        </SimpleGrid>
      )}
    </SectionCard>
  );
};
