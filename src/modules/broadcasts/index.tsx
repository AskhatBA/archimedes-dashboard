import { useState } from 'react';
import { Alert, Button, Card, Center, Group, Loader, Pagination, Stack, Text } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import { BroadcastForm } from './components/broadcast-form';
import { BroadcastsTable } from './components/broadcasts-table';
import { useBroadcasts } from './hooks/use-broadcasts';

export const Broadcasts = () => {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, refetch } = useBroadcasts(page);

  return (
    <Stack gap="lg">
      <BroadcastForm onSent={() => setPage(1)} />
      <Card withBorder radius="lg" padding="lg">
        <Stack gap="md">
          <Text fw={600}>История</Text>
          {isError && (
            <Alert
              color="red"
              variant="light"
              radius="md"
              icon={<IconAlertTriangle size={18} />}
              title="Не удалось загрузить историю"
            >
              <Button variant="subtle" color="red" size="compact-sm" onClick={() => refetch()}>
                Повторить
              </Button>
            </Alert>
          )}
          {isPending && (
            <Center mih={140}>
              <Loader color="violet" />
            </Center>
          )}
          {data?.items.length === 0 && (
            <Center mih={140}>
              <Text size="sm" c="dimmed">
                Рассылок ещё не было
              </Text>
            </Center>
          )}
          {data && data.items.length > 0 && <BroadcastsTable items={data.items} />}
          {data && data.totalPages > 1 && (
            <Group justify="flex-end">
              <Pagination
                value={page}
                total={data.totalPages}
                onChange={setPage}
                color="violet"
                radius="md"
                size="sm"
              />
            </Group>
          )}
        </Stack>
      </Card>
    </Stack>
  );
};
