import { Card, Group, SimpleGrid, Skeleton, Text, ThemeIcon } from '@mantine/core';
import {
  IconCalendarEvent,
  IconCalendarStats,
  IconCash,
  IconFileInvoice,
  IconUsers,
  type Icon,
} from '@tabler/icons-react';
import { formatCount } from '../constants';
import type { OverviewStats } from '../types';

type Total = {
  label: string;
  hint: string;
  icon: Icon;
  color: string;
  valueOf: (data: OverviewStats) => number;
};

const TOTALS: Total[] = [
  {
    label: 'Пациенты',
    hint: 'Профили в системе',
    icon: IconUsers,
    color: 'pink',
    valueOf: (data) => data.totalPatients,
  },
  {
    label: 'Записи на приём',
    hint: 'За всё время',
    icon: IconCalendarStats,
    color: 'cyan',
    valueOf: (data) => data.totalAppointments,
  },
  {
    label: 'Приёмы сегодня',
    hint: 'Без отменённых',
    icon: IconCalendarEvent,
    color: 'teal',
    valueOf: (data) => data.today.total,
  },
  {
    label: 'Заявки на возмещение',
    hint: 'Подано за всё время',
    icon: IconFileInvoice,
    color: 'violet',
    valueOf: (data) => data.totalRefundRequests,
  },
  {
    label: 'Принято страховой',
    hint: 'Заявки на возмещение',
    icon: IconCash,
    color: 'grape',
    valueOf: (data) => data.acceptedRefunds,
  },
];

/** The platform as a whole. Sits above the period switch because it does not follow it. */
export const Totals = ({ data }: { data: OverviewStats | undefined }) => (
  <SimpleGrid cols={{ base: 1, xs: 2, md: 3, lg: 5 }} spacing="lg">
    {TOTALS.map(({ label, hint, icon: Icon, color, valueOf }) => (
      <Card key={label} withBorder radius="lg" padding="md">
        {/* The figure goes first, so it stays level when a label takes two lines. */}
        <Group justify="space-between" wrap="nowrap" mb={6}>
          {data ? (
            <Text size="24px" fw={700} lh={1.2}>
              {formatCount(valueOf(data))}
            </Text>
          ) : (
            <Skeleton height={29} width={56} />
          )}
          <ThemeIcon variant="light" color={color} size={34} radius="md">
            <Icon size={18} stroke={1.6} />
          </ThemeIcon>
        </Group>
        <Text size="sm" fw={500}>
          {label}
        </Text>
        <Text size="xs" c="dimmed">
          {hint}
        </Text>
      </Card>
    ))}
  </SimpleGrid>
);
