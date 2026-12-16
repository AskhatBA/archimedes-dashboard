import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Center,
  Grid,
  Group,
  Pagination,
  SegmentedControl,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconAlertTriangle, IconSearch } from '@tabler/icons-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { axiosInstance } from '@/api';
import { ExcelExportButton } from './components/excel-export-button';
import { PaymentsTable } from './components/payments-table';
import { PAYMENT_PURPOSE_LABELS, PAYMENT_STATUSES } from './constants';
import type { Branch, PaymentHistory, PaymentPurpose, PaymentStatus } from './types';

const purposeOptions = (Object.keys(PAYMENT_PURPOSE_LABELS) as PaymentPurpose[]).map((value) => ({
  value,
  label: PAYMENT_PURPOSE_LABELS[value],
}));

const statusOptions = Object.entries(PAYMENT_STATUSES).map(([value, { label }]) => ({
  value,
  label,
}));

const defaultFilters = { search: '', status: null, branchId: null, dateFrom: '', dateTo: '' };
const PAGE_SIZE = 25;
const formatCount = new Intl.NumberFormat('ru-KZ');

export const Payments = () => {
  const [purpose, setPurpose] = useState<PaymentPurpose>('APPOINTMENT');
  const [filters, setFilters] = useState<{
    search: string;
    status: PaymentStatus | null;
    branchId: string | null;
    dateFrom: string;
    dateTo: string;
  }>(defaultFilters);
  const [page, setPage] = useState(1);
  const [search] = useDebouncedValue(filters.search.trim(), 300);
  const invalidRange = !!filters.dateFrom && !!filters.dateTo && filters.dateFrom > filters.dateTo;
  const searchReady = filters.search.trim() === search;
  const isAppointment = purpose === 'APPOINTMENT';
  const branchId = isAppointment ? filters.branchId : null;
  const hasFilters = Boolean(filters.search || filters.status || branchId || filters.dateFrom || filters.dateTo);
  const filterParams = {
    purpose,
    status: filters.status ?? undefined,
    branchId: branchId ?? undefined,
    search: search || undefined,
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
  };
  const params = { ...filterParams, page, limit: PAGE_SIZE };

  // Branches come from MIS; the list rarely changes, and only appointments are filtered by it.
  const branches = useQuery({
    queryKey: ['mis-branches'],
    enabled: isAppointment,
    staleTime: 10 * 60_000,
    queryFn: async ({ signal }) => {
      const { data } = await axiosInstance.get<{ branches: Branch[] }>('/mis/branches', { signal });
      return data.branches;
    },
  });
  const branchOptions = (branches.data ?? []).map(({ id, name, address }) => ({
    value: id,
    label: address ? `${name} · ${address}` : name,
  }));
  const branchesById = new Map((branches.data ?? []).map((branch) => [branch.id, branch]));

  const history = useQuery({
    queryKey: ['accounting-payments', params],
    enabled: !invalidRange && searchReady,
    queryFn: async ({ signal }) => {
      const { data } = await axiosInstance.get<PaymentHistory>('/payment/admin/history', {
        params,
        signal,
      });
      return data;
    },
  });

  const [justDownloaded, setJustDownloaded] = useState(false);
  useEffect(() => {
    if (!justDownloaded) return;
    const timer = window.setTimeout(() => setJustDownloaded(false), 2500);
    return () => window.clearTimeout(timer);
  }, [justDownloaded]);

  const excel = useMutation({
    onMutate: () => setJustDownloaded(false),
    onSuccess: () => setJustDownloaded(true),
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
      link.download = `История оплат — ${PAYMENT_PURPOSE_LABELS[purpose]}.xlsx`;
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

  const changePurpose = (next: PaymentPurpose) => {
    setPurpose(next);
    setPage(1);
    excel.reset();
  };

  const showLoading = !invalidRange && (history.isPending || !searchReady);

  return (
    <Card withBorder radius="lg" padding="md">
      <Stack gap="md">
        <Group justify="space-between" align="flex-start" gap="sm" wrap="nowrap">
          <Group gap="sm" align="flex-end" wrap="wrap" style={{ flex: 1, minWidth: 0 }}>
            <SegmentedControl
              aria-label="Вид оплаты"
              data={purposeOptions}
              value={purpose}
              onChange={(value) => changePurpose(value as PaymentPurpose)}
              color="violet"
              radius="md"
            />
            {isAppointment && (
              <Select
                aria-label="Филиал"
                placeholder={branches.isError ? 'Не удалось загрузить филиалы' : 'Все филиалы'}
                data={branchOptions}
                value={branchId}
                onChange={(value) => updateFilters({ branchId: value })}
                disabled={!branches.data}
                error={branches.isError}
                searchable
                clearable
                clearButtonProps={{ 'aria-label': 'Сбросить филиал' }}
                nothingFoundMessage="Филиал не найден"
                comboboxProps={{ width: 'max-content', position: 'bottom-start' }}
                w={{ base: '100%', xs: 320 }}
              />
            )}
          </Group>
          <ExcelExportButton
            purposeLabel={PAYMENT_PURPOSE_LABELS[purpose]}
            rows={showLoading || history.isError ? undefined : history.data?.total}
            pending={excel.isPending}
            done={justDownloaded}
            disabled={invalidRange || !searchReady}
            onClick={() => excel.mutate()}
          />
        </Group>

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

        {!invalidRange && !showLoading && history.isError && (
          <Alert color="red" title="Не удалось загрузить историю оплат" icon={<IconAlertTriangle size={18} />}>
            <Button variant="light" color="red" size="compact-sm" onClick={() => void history.refetch()}>
              Повторить
            </Button>
          </Alert>
        )}

        {!invalidRange && !showLoading && !history.isError && history.data && (
          <>
            {history.data.items.length > 0 ? (
              <PaymentsTable
                items={history.data.items}
                branches={isAppointment ? branchesById : undefined}
              />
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
