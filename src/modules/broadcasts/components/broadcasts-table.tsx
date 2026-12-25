import { Badge, Loader, ScrollArea, Stack, Table, Text, Tooltip } from '@mantine/core';
import dayjs from 'dayjs';
import { STATUS_COLORS, STATUS_LABELS, isActive } from '../constants';
import { describeFailure } from '../data';
import type { Broadcast } from '../types';

export const BroadcastsTable = ({ items }: { items: Broadcast[] }) => (
  <ScrollArea>
    <Table verticalSpacing="sm" miw={820}>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Уведомление</Table.Th>
          <Table.Th>Статус</Table.Th>
          <Table.Th>Устройства</Table.Th>
          <Table.Th>Отправил</Table.Th>
          <Table.Th>Когда</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {items.map((item) => (
          <Table.Tr key={item.id}>
            <Table.Td maw={380}>
              <Text size="sm" fw={500} style={{ overflowWrap: 'anywhere' }}>
                {item.title}
              </Text>
              <Text size="xs" c="dimmed" style={{ overflowWrap: 'anywhere' }}>
                {item.message}
              </Text>
            </Table.Td>
            <Table.Td>
              <Stack gap={4} align="flex-start">
                <Badge
                  variant="light"
                  color={STATUS_COLORS[item.status]}
                  leftSection={isActive(item.status) ? <Loader size={10} /> : undefined}
                >
                  {STATUS_LABELS[item.status]}
                </Badge>
                {item.status === 'FAILED' && (
                  <Text size="xs" c="red">
                    {describeFailure(item.error)}
                  </Text>
                )}
              </Stack>
            </Table.Td>
            <Table.Td>
              <Tooltip
                multiline
                maw={280}
                label="Для скольких устройств Firebase принял уведомление. Остальные удалили приложение, вышли из аккаунта или давно его не обновляли."
              >
                <Text size="sm" w="fit-content">
                  {item.successCount.toLocaleString('ru-RU')} из{' '}
                  {item.deviceCount.toLocaleString('ru-RU')}
                </Text>
              </Tooltip>
              {item.failureCount > 0 && (
                <Text size="xs" c="dimmed">
                  не принято: {item.failureCount.toLocaleString('ru-RU')}
                </Text>
              )}
            </Table.Td>
            <Table.Td>
              <Text size="sm" style={{ overflowWrap: 'anywhere' }}>
                {item.createdBy ?? '—'}
              </Text>
            </Table.Td>
            <Table.Td>
              <Text size="sm" c="dimmed" style={{ whiteSpace: 'nowrap' }}>
                {dayjs(item.createdAt).format('DD.MM.YYYY, HH:mm')}
              </Text>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  </ScrollArea>
);
