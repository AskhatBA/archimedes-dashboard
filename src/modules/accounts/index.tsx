import { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Center,
  Divider,
  Group,
  Loader,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import {
  IconAdjustments,
  IconKey,
  IconPlus,
  IconSearch,
  IconUsersGroup,
} from '@tabler/icons-react';
import { dashboardModules } from '@/shared/lib';
import { AccountDrawer } from './components/account-drawer';
import { CredentialsModal, ResetPasswordModal } from './components/password-modals';
import { useAccounts } from './hooks/use-accounts';
import type { Account, Credentials } from './types';

type Dialog =
  | { type: 'form'; account: Account | null }
  | { type: 'reset'; account: Account }
  | { type: 'credentials'; credentials: Credentials };

export const Accounts = () => {
  const { data = [], isPending, isError, refetch } = useAccounts();
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const close = () => setDialog(null);
  const showCredentials = (credentials: Credentials) => {
    setSearch('');
    setDialog({ type: 'credentials', credentials });
  };
  const query = search.trim().toLowerCase();
  const items = data.filter((account) => account.login.toLowerCase().includes(query));

  return (
    <Card withBorder radius="lg" padding="lg">
      <Stack gap="lg">
        <Group justify="space-between">
          <TextInput
            aria-label="Поиск по логину"
            placeholder="Поиск по логину"
            leftSection={<IconSearch size={16} />}
            radius="md"
            w={{ base: '100%', sm: 300 }}
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
          <Button
            leftSection={<IconPlus size={16} />}
            radius="md"
            w={{ base: '100%', sm: 'auto' }}
            onClick={() => setDialog({ type: 'form', account: null })}
          >
            Добавить аккаунт
          </Button>
        </Group>
        {isError && (
          <Alert color="red" title="Не удалось загрузить список аккаунтов">
            <Button variant="subtle" color="red" onClick={() => refetch()}>
              Повторить
            </Button>
          </Alert>
        )}
        {isPending && (
          <Center mih={180}>
            <Loader />
          </Center>
        )}
        {!isPending && !isError && items.length === 0 && (
          <Center mih={180}>
            <Stack gap="xs" align="center" c="dimmed">
              <IconUsersGroup size={32} stroke={1.5} />
              <Text size="sm">
                {query ? 'Ничего не найдено' : 'Пока нет аккаунтов сотрудников'}
              </Text>
            </Stack>
          </Center>
        )}
        {items.map((account) => (
          <Stack gap="lg" key={account.id}>
            <Divider />
            <Group justify="space-between" gap="md">
              <Stack gap="xs" flex="1 1 320px" miw={0}>
                <Group gap="xs">
                  <Text fw={600} size="sm" style={{ overflowWrap: 'anywhere' }}>
                    {account.login}
                  </Text>
                  <Badge size="sm" variant="light" color={account.enabled ? 'teal' : 'gray'}>
                    {account.enabled ? 'Активен' : 'Заблокирован'}
                  </Badge>
                </Group>
                <Group gap={6}>
                  {dashboardModules
                    .filter(({ id }) => account.modules.includes(id))
                    .map(({ id, label }) => (
                      <Badge key={id} variant="light" tt="none" fw={500} size="lg" radius="sm">
                        {label}
                      </Badge>
                    ))}
                </Group>
              </Stack>
              <Group gap="xs">
                <Button
                  leftSection={<IconAdjustments size={16} />}
                  radius="md"
                  size="xs"
                  variant="default"
                  onClick={() => setDialog({ type: 'form', account })}
                >
                  Доступ
                </Button>
                <Button
                  leftSection={<IconKey size={16} />}
                  radius="md"
                  size="xs"
                  variant="light"
                  onClick={() => setDialog({ type: 'reset', account })}
                >
                  Новый пароль
                </Button>
              </Group>
            </Group>
          </Stack>
        ))}
      </Stack>
      {dialog?.type === 'form' && (
        <AccountDrawer account={dialog.account} onClose={close} onCreated={showCredentials} />
      )}
      {dialog?.type === 'reset' && (
        <ResetPasswordModal account={dialog.account} onClose={close} onReset={showCredentials} />
      )}
      {dialog?.type === 'credentials' && (
        <CredentialsModal credentials={dialog.credentials} onClose={close} />
      )}
    </Card>
  );
};
