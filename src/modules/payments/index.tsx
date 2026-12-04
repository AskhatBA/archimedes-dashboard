import { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Center,
  Checkbox,
  Grid,
  Group,
  Pagination,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconAlertTriangle, IconDownload, IconSearch } from '@tabler/icons-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { axiosInstance } from '@/api';
import { PaymentsTable } from './components/payments-table';
import { PAYMENT_PURPOSE_LABELS, PAYMENT_STATUSES } from './constants';
import type { PaymentHistory, PaymentPurpose, PaymentStatus } from './types';

const allPurposes = Object.keys(PAYMENT_PURPOSE_LABELS) as PaymentPurpose[];

const statusOptions = Object.entries(PAYMENT_STATUSES).map(([value, { label }]) => ({
  value,
  label,
}));

const defaultFilters = { purposes: allPurposes, search: '', status: null, dateFrom: '', dateTo: '' };
const PAGE_SIZE = 25;
const formatCount = new Intl.NumberFormat('ru-KZ');

export const Payments = () => {
  const [filters, setFilters] = useState<{
    purposes: PaymentPurpose[];
    search: string;
    status: PaymentStatus | null;
    dateFrom: string;
    dateTo: string;
  }>(defaultFilters);
  const [page, setPage] = useState(1);
  const [search] = useDebouncedValue(filters.search.trim(), 300);
  const invalidRange = !!filters.dateFrom && !!filters.dateTo && filters.dateFrom > filters.dateTo;
  const hasPurposes = filters.purposes.length > 0;
  const searchReady = filters.search.trim() === search;
  const hasFilters = filters.purposes.length !== allPurposes.length ||
    Boolean(filters.search || filters.status || filters.dateFrom || filters.dateTo);
  const filterParams = {
    purpose: filters.purposes.join(','),
    status: filters.status ?? undefined,
    search: search || undefined,
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
  };
  const params = { ...filterParams, page, limit: PAGE_SIZE };

  const history = useQuery({
    queryKey: ['accounting-payments', params],
    enabled: hasPurposes && !invalidRange && searchReady,
    queryFn: async ({ signal }) => {
      const { data } = await axiosInstance.get<PaymentHistory>('/payment/admin/history', {
        params,
        signal,
      });
      return data;
    },
  });

  const excel = useMutation({
    mutationFn: async () => {
      const { data } = await axiosInstance.get<Blob>('/payment/admin/history/export', {
        params: filterParams,
        responseType: 'blob',
      });
      if (data.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
        throw new Error('Unexpected payment export format');
      }
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'История оплат.xlsx';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    },
  });
  const exportTooLarge = isAxiosError(excel.error) && excel.error.response?.status === 422;

  const updateFilters = (next: Partial<typeof filters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  };

  const showLoading = hasPurposes && !invalidRange && (history.isPending || !searchReady);

  return (
    <Card withBorder radius="lg" padding="md">
      <Stack gap="md">
        <Checkbox.Group
          label="Виды оплаты"
          value={filters.purposes}
          onChange={(values) => updateFilters({ purposes: allPurposes.filter((purpose) => values.includes(purpose)) })}
        >
          <Group gap="md" mt={8}>
            {allPurposes.map((purpose) => (
              <Checkbox key={purpose} value={purpose} label={PAYMENT_PURPOSE_LABELS[purpose]} color="violet" />
            ))}
          </Group>
        </Checkbox.Group>

        <Grid gap="sm">
          <Grid.Col span={{ base: 12, xs: 6, xl: 3 }}>
            <TextInput
              label="Поиск"
              placeholder="Телефон или ID платежа"
              leftSection={<IconSearch size={16} />}
              maxLength={80}
              value={filters.search}
              onChange={(event) => updateFilters({ search: event.currentTarget.value })}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, xs: 6, xl: 3 }}>
            <Select
              label="Статус платежа"
              placeholder="Все статусы"
              data={statusOptions}
              value={filters.status}
              onChange={(value) => updateFilters({ status: value as PaymentStatus | null })}
              clearable
              clearButtonProps={{ 'aria-label': 'Сбросить статус платежа' }}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 6, xl: 3 }}>
            <TextInput
              label="Дата создания с"
              type="date"
              value={filters.dateFrom}
              onChange={(event) => updateFilters({ dateFrom: event.currentTarget.value })}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 6, xl: 3 }}>
            <TextInput
              label="Дата создания по"
              type="date"
              value={filters.dateTo}
              onChange={(event) => updateFilters({ dateTo: event.currentTarget.value })}
              error={invalidRange ? 'Укажите дату не раньше начала периода' : undefined}
            />
          </Grid.Col>
        </Grid>

        <Group justify="space-between" gap="xs" mih={30}>
          <Text size="sm" c="dimmed">Время Алматы</Text>
          <Group gap="xs">
            {hasFilters && (
              <Button variant="subtle" color="gray" size="compact-sm" onClick={() => updateFilters(defaultFilters)}>
                Сбросить фильтры
              </Button>
            )}
            <Button
              variant="light"
              color="violet"
              size="compact-sm"
              leftSection={<IconDownload size={16} />}
              loading={excel.isPending}
              disabled={!hasPurposes || invalidRange || !searchReady}
              onClick={() => excel.mutate()}
            >
              Скачать Excel
            </Button>
          </Group>
        </Group>

        {excel.isError && (
          <Alert color="red" title="Не удалось скачать Excel" icon={<IconAlertTriangle size={18} />}>
            {exportTooLarge ? 'Слишком много строк для одного листа. Сузьте период выгрузки.' : 'Попробуйте скачать файл ещё раз.'}
          </Alert>
        )}

        {showLoading && (
          <Stack gap="sm" aria-busy="true" aria-label="Загружаем историю оплат">
            {[1, 2, 3, 4].map((row) => <Skeleton key={row} height={38} radius="sm" />)}
          </Stack>
        )}

        {!hasPurposes && (
          <Center mih={160}>
            <Text size="sm" c="dimmed">Выберите хотя бы один вид оплаты</Text>
          </Center>
        )}

        {hasPurposes && !invalidRange && !showLoading && history.isError && (
          <Alert color="red" title="Не удалось загрузить историю оплат" icon={<IconAlertTriangle size={18} />}>
            <Button variant="light" color="red" size="compact-sm" onClick={() => void history.refetch()}>
              Повторить
            </Button>
          </Alert>
        )}

        {hasPurposes && !invalidRange && !showLoading && !history.isError && history.data && (
          <>
            {history.data.items.length > 0 ? (
              <PaymentsTable items={history.data.items} />
            ) : (
              <Center mih={160}>
                <Text size="sm" c="dimmed">
                  По этим фильтрам платежей нет
                </Text>
              </Center>
            )}
            {history.data.total > 0 && (
              <Group justify="space-between" aria-label="Страницы истории оплат">
                <Text size="sm" c="dimmed">
                  Платежей · {formatCount.format(history.data.total)}
                </Text>
                {history.data.totalPages > 1 && (
                  <Pagination
                    aria-label="Страницы"
                    getItemProps={(number) => ({ 'aria-label': `Страница ${number}` })}
                    total={history.data.totalPages}
                    value={history.data.page}
                    onChange={setPage}
                    siblings={0}
                    boundaries={1}
                    size="sm"
                    color="violet"
                  />
                )}
              </Group>
            )}
          </>
        )}
      </Stack>
    </Card>
  );
};
