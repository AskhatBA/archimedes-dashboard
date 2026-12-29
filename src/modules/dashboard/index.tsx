import { useState } from 'react';
import {
  ActionIcon,
  Alert,
  Button,
  Grid,
  Group,
  SegmentedControl,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import {
  IconAlertTriangle,
  IconCalendarPlus,
  IconCreditCard,
  IconFileInvoice,
  IconRefresh,
  IconUserHeart,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { AttentionCard } from './components/attention-card';
import { BookingsCard } from './components/bookings-card';
import { KpiCard } from './components/kpi-card';
import { RevenueCard } from './components/revenue-card';
import { Totals } from './components/totals';
import { WeekCard } from './components/week-card';
import { PERIOD_OPTIONS, formatAmount, formatCount, formatDay } from './constants';
import styles from './dashboard.module.css';
import { useDashboard } from './hooks/use-dashboard';
import type { OverviewPeriod, OverviewStats } from './types';

const LoadingState = () => (
  <Stack gap="lg" aria-busy="true" aria-label="Загружаем сводку">
    <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing="lg">
      {[1, 2, 3, 4].map((card) => (
        <Skeleton key={card} height={168} radius="lg" />
      ))}
    </SimpleGrid>
    <Grid gap="lg">
      <Grid.Col span={{ base: 12, lg: 7, xl: 8 }}>
        <Skeleton height={400} radius="lg" />
      </Grid.Col>
      <Grid.Col span={{ base: 12, lg: 5, xl: 4 }}>
        <Skeleton height={400} radius="lg" />
      </Grid.Col>
    </Grid>
  </Stack>
);

const Kpis = ({ data }: { data: OverviewStats }) => {
  const { daily, revenue } = data;

  return (
    <SimpleGrid cols={{ base: 1, xs: 2, lg: revenue ? 4 : 3 }} spacing="lg">
      {revenue && (
        <KpiCard
          label="Оплачено картой"
          comparison={revenue}
          format={formatAmount}
          trend={daily.map((day) =>
            Object.values(day.revenue ?? {}).reduce((total, amount) => total + amount, 0),
          )}
          hint={
            revenue.refunded > 0
              ? `Возвращено за отмены: ${formatAmount(revenue.refunded)}`
              : 'Возвратов за отмены не было'
          }
          icon={IconCreditCard}
          iconColor="teal"
        />
      )}
      <KpiCard
        label="Новые записи"
        comparison={data.bookings}
        format={formatCount}
        trend={daily.map((day) => day.bookings)}
        hint="По дате создания записи"
        icon={IconCalendarPlus}
        iconColor="violet"
      />
      <KpiCard
        label="Новые пациенты"
        comparison={data.newPatients}
        format={formatCount}
        trend={daily.map((day) => day.newPatients)}
        hint="Впервые заполнили профиль"
        icon={IconUserHeart}
        iconColor="pink"
      />
      <KpiCard
        label="Новые заявки"
        comparison={data.refundRequests}
        format={formatCount}
        trend={daily.map((day) => day.refundRequests)}
        hint={`На возмещение, страховая приняла ${formatCount(data.refundRequests.accepted)}`}
        icon={IconFileInvoice}
        iconColor="grape"
        neutral
      />
    </SimpleGrid>
  );
};

export const Dashboard = () => {
  const [days, setDays] = useState<OverviewPeriod>(30);
  const { data, isPending, isPlaceholderData, isFetching, isError, dataUpdatedAt, refetch } =
    useDashboard(days);

  return (
    <Stack gap="lg" className={styles.root}>
      {(data || isPending) && <Totals data={data} />}

      <Group justify="space-between" gap="sm">
        <Group gap="md">
          <SegmentedControl
            aria-label="Период"
            data={PERIOD_OPTIONS}
            value={`${days}`}
            onChange={(value) => setDays(Number(value) as OverviewPeriod)}
            color="violet"
            radius="md"
          />
          {data && (
            <Text size="sm" c="dimmed">
              {formatDay(data.period.from)} — {formatDay(data.period.to)}, сравнение с предыдущими{' '}
              {data.period.days} днями
            </Text>
          )}
        </Group>
        {data && (
          <Group gap="xs">
            <Text size="sm" c={isError ? 'red' : 'dimmed'}>
              {isError ? 'Не удалось обновить, данные на' : 'Обновлено в'}{' '}
              {dayjs(dataUpdatedAt).format('HH:mm')}
            </Text>
            <Tooltip label="Обновить">
              <ActionIcon
                variant="default"
                size="lg"
                radius="md"
                aria-label="Обновить"
                loading={isFetching}
                onClick={() => refetch()}
              >
                <IconRefresh size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>
        )}
      </Group>

      {isPending && <LoadingState />}

      {isError && !data && (
        <Alert
          color="red"
          variant="light"
          radius="md"
          icon={<IconAlertTriangle size={18} />}
          title="Не удалось загрузить сводку"
        >
          <Button variant="light" color="red" size="compact-sm" onClick={() => refetch()}>
            Повторить
          </Button>
        </Alert>
      )}

      {data && (
        <Stack gap="lg" style={{ opacity: isPlaceholderData ? 0.6 : 1 }}>
          <Kpis data={data} />
          <Grid gap="lg">
            {/* In one column the queues come first: they are what someone opens the page for. */}
            <Grid.Col span={{ base: 12, lg: 7, xl: 8 }} order={{ base: 2, lg: 1 }}>
              <Stack gap="lg">
                {data.revenue && <RevenueCard revenue={data.revenue} daily={data.daily} />}
                <BookingsCard bookings={data.bookings} daily={data.daily} />
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, lg: 5, xl: 4 }} order={{ base: 1, lg: 2 }}>
              <Stack gap="lg">
                {data.attention.length > 0 && <AttentionCard items={data.attention} />}
                <WeekCard today={data.today} week={data.week} />
              </Stack>
            </Grid.Col>
          </Grid>
        </Stack>
      )}
    </Stack>
  );
};
