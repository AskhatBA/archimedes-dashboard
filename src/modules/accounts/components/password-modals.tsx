import { Alert, Button, CopyButton, Group, Modal, Stack, Text, TextInput } from '@mantine/core';
import { IconCheck, IconCopy } from '@tabler/icons-react';
import { accountError } from '../data';
import { useResetPassword } from '../hooks/use-accounts';
import type { Account, Credentials } from '../types';

type ResetProps = {
  account: Account;
  onReset: (credentials: Credentials) => void;
  onClose: () => void;
};

export const ResetPasswordModal = ({ account, onReset, onClose }: ResetProps) => {
  const reset = useResetPassword();
  return (
    <Modal
      centered
      opened
      radius="lg"
      title="Сгенерировать новый пароль?"
      onClose={() => {
        if (!reset.isPending) onClose();
      }}
    >
      <Stack>
        <Text size="sm" style={{ overflowWrap: 'anywhere' }}>
          Сотрудник с логином <b>{account.login}</b> выйдет из Dashboard. Старый пароль перестанет
          действовать.
        </Text>
        {reset.isError && <Alert color="red">{accountError(reset.error)}</Alert>}
        <Group justify="flex-end">
          <Button variant="default" disabled={reset.isPending} onClick={onClose}>
            Отмена
          </Button>
          <Button
            loading={reset.isPending}
            onClick={() => reset.mutate(account.id, { onSuccess: onReset })}
          >
            Сгенерировать
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export const CredentialsModal = ({
  credentials,
  onClose,
}: {
  credentials: Credentials;
  onClose: () => void;
}) => (
  <Modal
    centered
    opened
    radius="lg"
    title="Данные для входа"
    onClose={onClose}
    closeOnClickOutside={false}
    closeOnEscape={false}
    withCloseButton={false}
  >
    <Stack>
      <Text size="sm">
        Сохраните пароль и передайте его сотруднику по защищённому каналу. После закрытия окна
        посмотреть пароль снова будет нельзя.
      </Text>
      <TextInput label="Логин" value={credentials.account.login} readOnly />
      <TextInput
        label="Пароль"
        value={credentials.password}
        readOnly
        onFocus={(event) => event.currentTarget.select()}
        styles={{ input: { fontFamily: 'monospace' } }}
      />
      <Group justify="space-between">
        <CopyButton value={credentials.password}>
          {({ copied, copy }) => (
            <Button
              variant="light"
              onClick={copy}
              leftSection={copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
            >
              {copied ? 'Скопировано' : 'Копировать пароль'}
            </Button>
          )}
        </CopyButton>
        <Button onClick={onClose}>Готово</Button>
      </Group>
    </Stack>
  </Modal>
);
