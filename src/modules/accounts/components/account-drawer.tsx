import {
  Alert,
  Button,
  Checkbox,
  Divider,
  Drawer,
  Group,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
} from '@mantine/core';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { dashboardModules } from '@/shared/lib';
import { accountError, moduleDescriptions } from '../data';
import { useSaveAccount } from '../hooks/use-accounts';
import type { Account, Credentials } from '../types';

const schema = yup.object({
  login: yup
    .string()
    .trim()
    .required('Введите логин')
    .max(254, 'Не более 254 символов')
    .matches(
      /^(?:[a-z0-9][a-z0-9._-]{2,63}|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})$/i,
      'Укажите email или логин из 3–64 символов, начиная с буквы или цифры.',
    ),
  modules: yup.array().min(1, 'Выберите хотя бы один модуль'),
});

type Props = {
  account: Account | null;
  onClose: () => void;
  onCreated: (credentials: Credentials) => void;
};

export const AccountDrawer = ({ account, onClose, onCreated }: Props) => {
  const save = useSaveAccount();
  const form = useFormik<Omit<Account, 'id'>>({
    initialValues: {
      login: account?.login ?? '',
      // The server may still return modules this dashboard no longer has.
      modules: dashboardModules
        .map(({ id }) => id)
        .filter((id) => account?.modules.includes(id)),
      enabled: account?.enabled ?? true,
    },
    validationSchema: account ? schema.omit(['login']) : schema,
    onSubmit: async (values) => {
      try {
        const credentials = await save.mutateAsync({
          id: account?.id,
          ...values,
          login: values.login.trim(),
        });
        if (credentials) onCreated(credentials);
        else onClose();
      } catch {
        // The error stays in the form so the selected modules can be kept.
      }
    },
  });

  return (
    <Drawer
      opened
      position="right"
      size={550}
      padding="lg"
      title={
        <Text fw={600} size="lg">
          {account ? 'Настройки доступа' : 'Новый аккаунт'}
        </Text>
      }
      onClose={() => {
        if (!save.isPending) onClose();
      }}
    >
      <form onSubmit={form.handleSubmit} noValidate>
        <Stack gap="lg">
          {account ? (
            <Group justify="space-between">
              <Text fw={600} style={{ overflowWrap: 'anywhere' }}>
                {account.login}
              </Text>
              <Switch
                label="Вход разрешён"
                checked={form.values.enabled}
                onChange={(e) => form.setFieldValue('enabled', e.currentTarget.checked)}
              />
            </Group>
          ) : (
            <TextInput
              label="Логин или email"
              description="Для логина используйте латинские буквы, цифры, точку, дефис или подчёркивание."
              placeholder="support"
              radius="md"
              autoComplete="off"
              autoCapitalize="none"
              data-autofocus
              {...form.getFieldProps('login')}
              error={form.touched.login && form.errors.login}
            />
          )}
          <Divider />
          <Checkbox.Group
            label={`Доступные модули · ${form.values.modules.length} из ${dashboardModules.length}`}
            description="Сотрудник сможет выполнять все действия в выбранных модулях."
            value={form.values.modules}
            onChange={(value) => form.setFieldValue('modules', value)}
            error={form.submitCount > 0 && form.errors.modules}
          >
            <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="md" verticalSpacing="md" my="md">
              {dashboardModules.map(({ id, label }) => (
                <Checkbox key={id} value={id} label={label} description={moduleDescriptions[id]} />
              ))}
            </SimpleGrid>
          </Checkbox.Group>
          {save.isError && <Alert color="red">{accountError(save.error)}</Alert>}
          <Text size="sm" c="dimmed">
            {account
              ? 'После сохранения текущая сессия сотрудника завершится.'
              : 'Пароль сгенерируется автоматически и будет показан один раз.'}
          </Text>
          <Group justify="flex-end">
            <Button variant="default" radius="md" disabled={save.isPending} onClick={onClose}>
              Отмена
            </Button>
            <Button
              type="submit"
              radius="md"
              loading={form.isSubmitting}
              disabled={!!account && !form.dirty}
            >
              {account ? 'Сохранить' : 'Создать аккаунт'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Drawer>
  );
};
