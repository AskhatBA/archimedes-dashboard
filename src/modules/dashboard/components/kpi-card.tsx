import { Sparkline } from '@mantine/charts';
import { Card, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconMinus,
  type Icon,
} from '@tabler/icons-react';
import type { Comparison } from '../types';

type Props = {
  label: string;
  comparison: Comparison;
  format: (value: number) => string;
  /** Daily values of the period, oldest first. */
  trend: number[];
  hint: string;
  icon: Icon;
  iconColor: string;
  /** Set when a rise is neither good nor bad, so the change carries no colour. */
  neutral?: boolean;
};

const Change = ({
  comparison: { current, previous },
  format,
  neutral,
}: Pick<Props, 'comparison' | 'format' | 'neutral'>) => {
  const diff = current - previous;
  const percent = previous > 0 ? Math.round((Math.abs(diff) / previous) * 100) : null;
  const steady = diff === 0 || percent === 0;
  const ChangeIcon = steady ? IconMinus : diff > 0 ? IconArrowUpRight : IconArrowDownRight;
  const color = neutral || steady ? 'dimmed' : diff > 0 ? 'teal' : 'red';
  // There is no percentage of zero, so a rise from nothing is shown as the figure itself.
  const change = steady
    ? 'Без изменений'
    : percent === null
      ? `+${format(diff)}`
      : `${diff > 0 ? '+' : '−'}${percent}%`;

  return (
    <Group gap="0 6px">
      <Group gap={2} wrap="nowrap">
        <Text c={color} span lh={0}>
          <ChangeIcon size={16} aria-hidden />
        </Text>
        <Text size="sm" fw={600} c={color} style={{ whiteSpace: 'nowrap' }}>
          {change}
        </Text>
      </Group>
      {diff !== 0 && (
        <Text size="sm" c="dimmed">
          было {format(previous)}
        </Text>
      )}
    </Group>
  );
};

export const KpiCard = ({
  label,
  comparison,
  format,
  trend,
  hint,
  icon: Icon,
  iconColor,
  neutral,
}: Props) => (
  <Card withBorder radius="lg" padding="lg" h="100%">
    <Stack gap="sm" h="100%">
      <Group justify="space-between" align="center" wrap="nowrap">
        <Text size="sm" c="dimmed" fw={500}>
          {label}
        </Text>
        <ThemeIcon variant="light" color={iconColor} size={34} radius="md">
          <Icon size={18} stroke={1.6} />
        </ThemeIcon>
      </Group>
      {/* A sparkline with no room beside a long sum wraps to a second line and is cut off. */}
      <Group justify="space-between" align="flex-start" gap="md" h={32} style={{ overflow: 'hidden' }}>
        <Text size="28px" fw={700} lh={1.1} style={{ whiteSpace: 'nowrap' }}>
          {format(comparison.current)}
        </Text>
        {trend.some((value) => value > 0) && (
          <Sparkline
            aria-hidden
            data={trend}
            color="var(--overview-violet)"
            curveType="monotone"
            strokeWidth={1.5}
            fillOpacity={0.15}
            withGradient={false}
            h={32}
            maw={110}
            flex="1 0 60px"
          />
        )}
      </Group>
      <Change comparison={comparison} format={format} neutral={neutral} />
      <Text size="xs" c="dimmed" mt="auto">
        {hint}
      </Text>
    </Stack>
  </Card>
);
