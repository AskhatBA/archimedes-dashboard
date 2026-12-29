import { BarChart } from '@mantine/charts';
import { Center, Group, Paper, Stack, Text } from '@mantine/core';
import dayjs from 'dayjs';
import { Rectangle, type BarShapeProps } from 'recharts';
import { formatDay } from '../constants';
import { Swatch } from './swatch';

type Series = { name: string; label: string; color: string };
type Row = { date: string } & Record<string, number | string>;

type Props = {
  data: Row[];
  /** Bottom of the stack first. */
  series: Series[];
  format: (value: number) => string;
  formatAxis: (value: number) => string;
  /** Shown instead of the plot when the whole period is empty. */
  empty: string;
  label: string;
};

const HEIGHT = 220;

const valueOf = (row: Row, name: string) => Number(row[name] ?? 0);

const DayTooltip = ({ row, series, format }: { row: Row } & Pick<Props, 'series' | 'format'>) => (
  <Paper withBorder shadow="md" radius="md" px="sm" py="xs">
    <Text size="sm" fw={600} mb={4}>
      {dayjs(row.date).format('D MMMM, dddd')}
    </Text>
    <Stack gap={2}>
      {series.map(({ name, label, color }) => (
        <Group key={name} justify="space-between" gap="lg" wrap="nowrap">
          <Group gap={6} wrap="nowrap">
            <Swatch color={color} />
            <Text size="sm">{label}</Text>
          </Group>
          <Text size="sm" fw={500}>
            {format(valueOf(row, name))}
          </Text>
        </Group>
      ))}
      {series.length > 1 && (
        <Group justify="space-between" gap="lg">
          <Text size="sm" c="dimmed">
            Всего
          </Text>
          <Text size="sm" fw={600}>
            {format(series.reduce((total, { name }) => total + valueOf(row, name), 0))}
          </Text>
        </Group>
      )}
    </Stack>
  </Paper>
);

/** One column per clinic day, stacked when there is more than one series. */
export const DailyBars = ({ data, series, format, formatAxis, empty, label }: Props) => {
  if (!data.some((row) => series.some(({ name }) => valueOf(row, name) > 0))) {
    return (
      <Center h={HEIGHT / 2}>
        <Text size="sm" c="dimmed" ta="center">
          {empty}
        </Text>
      </Center>
    );
  }

  return (
    <BarChart
      h={HEIGHT}
      role="group"
      aria-label={label}
      data={data}
      dataKey="date"
      type="stacked"
      series={series}
      maxBarWidth={24}
      tickLine="none"
      strokeDasharray="0"
      gridColor="var(--overview-track)"
      valueFormatter={formatAxis}
      xAxisProps={{ tickFormatter: formatDay, minTickGap: 24 }}
      yAxisProps={{ allowDecimals: false, width: 56 }}
      barProps={({ name }) => ({
        shape: ({ x, y, width, height, fill, payload }: BarShapeProps) => {
          const above = series.slice(series.findIndex((item) => item.name === name) + 1);
          const covered = above.some((item) => valueOf(payload as Row, item.name) > 0);
          // Only the top of a stack is rounded; under it a gap separates the segments.
          const gap = covered && height > 4 ? 2 : 0;

          return (
            <Rectangle
              x={x}
              y={y + gap}
              width={width}
              height={height - gap}
              fill={fill}
              radius={covered ? 0 : [4, 4, 0, 0]}
            />
          );
        },
      })}
      tooltipProps={{
        content: ({ active, payload }) => {
          const row = payload?.[0]?.payload as Row | undefined;
          return active && row ? <DayTooltip row={row} series={series} format={format} /> : null;
        },
      }}
    />
  );
};
