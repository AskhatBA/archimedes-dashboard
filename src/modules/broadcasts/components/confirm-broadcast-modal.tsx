import { Alert, Button, Group, Modal, Stack, Text } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { DEVICES, formatCount } from '../constants';
import type { BroadcastText } from '../types';
import { PushPreview } from './push-preview';

type Props = {
  opened: boolean;
  text: BroadcastText;
  devices: number;
  error: string | null;
  isSending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export const ConfirmBroadcastModal = ({
  opened,
  text,
  devices,
  error,
  isSending,
  onConfirm,
  onClose,
}: Props) => (
  <Modal
    opened={opened}
    onClose={() => {
      if (!isSending) onClose();
    }}
    centered
    radius="lg"
    title={
      <Text fw={600} size="lg">
        Отправить всем?
      </Text>
    }
  >
    <Stack gap="md">
      <PushPreview {...text} />
      <Text size="sm">
        Уведомление получат все, у кого оно включено: {formatCount(devices, DEVICES)}. Отозвать
        или исправить его после отправки нельзя.
      </Text>
      {error && (
        <Alert color="red" variant="light" radius="md" icon={<IconAlertCircle size={18} />}>
          {error}
        </Alert>
      )}
      <Group justify="flex-end" gap="sm">
        <Button variant="default" radius="md" disabled={isSending} onClick={onClose}>
          Отмена
        </Button>
        <Button color="violet" radius="md" loading={isSending} onClick={onConfirm}>
          Отправить
        </Button>
      </Group>
    </Stack>
  </Modal>
);
