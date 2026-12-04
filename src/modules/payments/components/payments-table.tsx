import { Badge, Stack, Table, Text } from '@mantine/core';
import { PAYMENT_PURPOSE_LABELS, PAYMENT_STATUSES } from '../constants';
import type { Payment, PaymentRefund } from '../types';

const REFUND_LABELS: Record<PaymentRefund['status'], string> = {
  COMPLETED: 'Возвращено',
  PENDING: 'Возврат в обработке',
  FAILED: 'Возврат не прошёл',
};

const amountFormat = new Intl.NumberFormat('ru-KZ', {
  style: 'currency',
  currency: 'KZT',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateFormat = new Intl.DateTimeFormat('ru-KZ', {
  timeZone: 'Asia/Almaty',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export const PaymentsTable = ({ items }: { items: Payment[] }) => (
  <Table.ScrollContainer minWidth={850} type="native" tabIndex={0} role="region" aria-label="Таблица платежей">
    <Table verticalSpacing="sm" highlightOnHover aria-label="История оплат">
      <Table.Thead>
        <Table.Tr>
          <Table.Th scope="col">Дата создания</Table.Th>
          <Table.Th scope="col" ta="right">Сумма</Table.Th>
          <Table.Th scope="col">Статус</Table.Th>
          <Table.Th scope="col">Плательщик</Table.Th>
          <Table.Th scope="col">Назначение</Table.Th>
          <Table.Th scope="col">Идентификаторы</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {items.map((payment) => {
          const status = PAYMENT_STATUSES[payment.status];

          return (
            <Table.Tr key={payment.id}>
              <Table.Td style={{ whiteSpace: 'nowrap' }}>
                {dateFormat.format(new Date(payment.createdAt))}
              </Table.Td>
              <Table.Td ta="right" fw={600} style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                {amountFormat.format(payment.amount)}
              </Table.Td>
              <Table.Td>
                <Stack gap={4} align="flex-start">
                  <Badge variant="light" color={status.color} tt="none">{status.label}</Badge>
                  {payment.needsReview && <Text size="xs">Требует проверки</Text>}
                  {payment.refund && (
                    <Text size="xs" c="dimmed">
                      {REFUND_LABELS[payment.refund.status]} · {amountFormat.format(payment.refund.amount)}
                    </Text>
                  )}
                </Stack>
              </Table.Td>
              <Table.Td>
                <Stack gap={2}>
                  <Text size="sm" fw={500}>{payment.payerName ?? 'Без имени'}</Text>
                  <Text size="xs" c="dimmed">{payment.payerPhone}</Text>
                </Stack>
              </Table.Td>
              <Table.Td maw={280} style={{ overflowWrap: 'anywhere' }}>
                <Stack gap={2}>
                  <Text size="sm">{payment.description}</Text>
                  <Text size="xs" c="dimmed">{PAYMENT_PURPOSE_LABELS[payment.purpose]}</Text>
                </Stack>
              </Table.Td>
              <Table.Td maw={240} style={{ overflowWrap: 'anywhere' }}>
                <Stack gap={2}>
                  {payment.pgPaymentId && (
                    <Text size="sm">FreedomPay · {payment.pgPaymentId}</Text>
                  )}
                  <Text size="xs" c="dimmed">{payment.id}</Text>
                </Stack>
              </Table.Td>
            </Table.Tr>
          );
        })}
      </Table.Tbody>
    </Table>
  </Table.ScrollContainer>
);
