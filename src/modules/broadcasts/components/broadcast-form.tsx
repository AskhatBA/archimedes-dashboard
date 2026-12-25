import { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Grid,
  Group,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Textarea,
} from '@mantine/core';
import { IconAlertTriangle, IconSend } from '@tabler/icons-react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
  DEVICES,
  MESSAGE_MAX_LENGTH,
  PATIENTS,
  TITLE_MAX_LENGTH,
  formatCount,
} from '../constants';
import { resolveBroadcastErrorMessage } from '../data';
import { useBroadcastAudience, useSendBroadcast } from '../hooks/use-broadcasts';
import type { BroadcastText } from '../types';
import { ConfirmBroadcastModal } from './confirm-broadcast-modal';
import { PushPreview } from './push-preview';

const schema = yup.object({
  title: yup
    .string()
    .trim()
    .required('Введите заголовок')
    .max(TITLE_MAX_LENGTH, `Не более ${TITLE_MAX_LENGTH} символов`),
  message: yup
    .string()
    .trim()
    .required('Введите текст')
    .max(MESSAGE_MAX_LENGTH, `Не более ${MESSAGE_MAX_LENGTH} символов`),
});

type Props = {
  onSent: () => void;
};

export const BroadcastForm = ({ onSent }: Props) => {
  const audience = useBroadcastAudience();
  const send = useSendBroadcast();
  // The text being confirmed, with the id it is sent under. Retrying after an error keeps
  // the id, and the backend sends one id only once.
  const [draft, setDraft] = useState<(BroadcastText & { id: string }) | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const form = useFormik<BroadcastText>({
    initialValues: { title: '', message: '' },
    validationSchema: schema,
    onSubmit: (values) => {
      const text = { title: values.title.trim(), message: values.message.trim() };
      if (draft?.title !== text.title || draft.message !== text.message) {
        setDraft({ ...text, id: crypto.randomUUID() });
        send.reset();
      }
      setIsConfirming(true);
    },
  });

  const handleConfirm = async () => {
    if (!draft) return;
    try {
      await send.mutateAsync(draft);
      setIsConfirming(false);
      setDraft(null);
      form.resetForm();
      onSent();
    } catch {
      // Shown in the modal, which stays open for a retry.
    }
  };

  const { data } = audience;
  const canSend = Boolean(data?.isPushConfigured && data.devices > 0);

  return (
    <Card withBorder radius="lg" padding="lg">
      <Grid gap="xl">
        <Grid.Col span={{ base: 12, md: 7 }}>
          <form onSubmit={form.handleSubmit} noValidate>
            <Stack gap="md">
              <TextInput
                label="Заголовок"
                placeholder="Клиника работает 1 января"
                radius="md"
                withAsterisk
                {...form.getFieldProps('title')}
                error={form.touched.title && form.errors.title}
                description={`${form.values.title.trim().length} из ${TITLE_MAX_LENGTH}`}
                inputWrapperOrder={['label', 'input', 'error', 'description']}
              />
              <Textarea
                label="Текст"
                placeholder="Принимаем с 10:00 до 16:00. Записаться можно в приложении."
                radius="md"
                withAsterisk
                autosize
                minRows={3}
                maxRows={6}
                {...form.getFieldProps('message')}
                error={form.touched.message && form.errors.message}
                description={`${form.values.message.trim().length} из ${MESSAGE_MAX_LENGTH}. В списке уведомлений приложения видны три строки, это около 120 символов.`}
                inputWrapperOrder={['label', 'input', 'error', 'description']}
              />
              {data && !data.isPushConfigured && (
                <Alert
                  color="orange"
                  variant="light"
                  radius="md"
                  icon={<IconAlertTriangle size={18} />}
                  title="Уведомления не настроены"
                >
                  На сервере не заданы ключи Firebase (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL,
                  FIREBASE_PRIVATE_KEY). Пока их нет, отправить рассылку нельзя.
                </Alert>
              )}
              <Group justify="flex-end">
                <Button
                  type="submit"
                  color="violet"
                  radius="md"
                  leftSection={<IconSend size={16} />}
                  disabled={!canSend}
                >
                  Отправить всем
                </Button>
              </Group>
            </Stack>
          </form>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Stack gap="md">
            <Stack gap={4}>
              <Text size="sm" fw={500}>
                Получатели
              </Text>
              {audience.isPending && <Skeleton h={44} radius="md" />}
              {audience.isError && (
                <Group gap="xs">
                  <Text size="sm" c="red">
                    Не удалось посчитать устройства
                  </Text>
                  <Button size="compact-sm" variant="subtle" onClick={() => audience.refetch()}>
                    Повторить
                  </Button>
                </Group>
              )}
              {data && (
                <>
                  <Text size="xl" fw={700}>
                    {formatCount(data.devices, DEVICES)}
                  </Text>
                  <Text size="sm" c="dimmed">
                    У {formatCount(data.users, PATIENTS)} · iPhone {data.ios.toLocaleString('ru-RU')}{' '}
                    · Android {data.android.toLocaleString('ru-RU')}
                  </Text>
                </>
              )}
            </Stack>
            <Stack gap={4}>
              <Text size="sm" fw={500}>
                Как увидит пациент
              </Text>
              <PushPreview title={form.values.title.trim()} message={form.values.message.trim()} />
            </Stack>
          </Stack>
        </Grid.Col>
      </Grid>
      {draft && (
        <ConfirmBroadcastModal
          opened={isConfirming}
          text={draft}
          devices={data?.devices ?? 0}
          error={send.isError ? resolveBroadcastErrorMessage(send.error) : null}
          isSending={send.isPending}
          onConfirm={handleConfirm}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </Card>
  );
};
