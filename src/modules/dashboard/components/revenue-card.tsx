import { Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { REVENUE_SERIES, formatAmount, formatCompact, pluralize, shareOf } from '../constants';
import type { DailyStats, Revenue } from '../types';
import { DailyBars } from './daily-bars';
import { SectionCard } from './section-card';
import { Swatch } from './swatch';

type Props = { revenue: Revenue; daily: DailyStats[] };

export const RevenueCard = ({ revenue, daily }: Props) => (
  <SectionCard title="Оплаты по дням" description="Успешные платежи картой в приложении">
    {/* The legend carries the sums, so no figure depends on telling the colours apart. */}
    <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="md">
      {REVENUE_SERIES.map(({ name, label, color }) => {
        const { amount = 0, count = 0 } =
          revenue.byPurpose.find(({ purpose }) => purpose === name) ?? {};

        return (
          <Stack key={name} gap={2}>
            <Group gap={6} wrap="nowrap">
              <Swatch color={color} />
              <Text size="sm" c="dimmed">
                {label}
              </Text>
            </Group>
            <Text fw={600}>{formatAmount(amount)}</Text>
            <Text size="xs" c="dimmed">
              {count} {pluralize(count, ['платёж', 'платежа', 'платежей'])}
              {amount > 0 && ` · ${shareOf(amount, revenue.current)}%`}
            </Text>
          </Stack>
        );
      })}
    </SimpleGrid>
    <DailyBars
      label="Оплаты по дням"
      data={daily.map(({ date, revenue: amounts }) => ({ date, ...amounts }))}
      series={REVENUE_SERIES}
      format={formatAmount}
      formatAxis={formatCompact}
      empty="За этот период успешных оплат не было"
    />
  </SectionCard>
);
