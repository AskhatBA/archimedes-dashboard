import { useState, type ComponentType } from 'react';
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Center,
  Checkbox,
  Drawer,
  Group,
  Loader,
  Select,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
  IconArrowLeft,
  IconChevronLeft,
  IconChevronRight,
  IconMessages,
  IconUser,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useSupportSocket } from './hooks/use-support-socket';
import { useQueue } from './hooks/use-support';
import { Conversation } from './components/conversation';
import { feedbackLabels, statuses, type QueueItem } from './types';
import styles from './support.module.css';

const options = [
  { value: '', label: 'Все статусы' },
  ...Object.entries(statuses).map(([value, { label }]) => ({ value, label })),
];

type Props = { PatientPanel: ComponentType<{ ticketId: number }> };

export const SupportInbox = ({ PatientPanel }: Props) => {
  const [selected, setSelected] = useState<QueueItem | null>(null);
  const [status, setStatus] = useState('');
  const [complaints, setComplaints] = useState(false);
  const [page, setPage] = useState(1);
  const [showProfile, setShowProfile] = useState(false);
  const compact = useMediaQuery('(max-width: 77em)');
  const { request, reconnecting } = useSupportSocket();
  const queue = useQueue(page, status, complaints);
  const current = queue.data?.items.find((item) => item.id === selected?.id) ?? selected;

  return (
    <div className={styles.inbox} data-selected={!!current}>
      <section className={styles.queue} aria-label="Очередь обращений">
        <Stack p="md" gap="xs">
          <Group justify="space-between">
            <Text fw={600}>Обращения</Text>
            <Text c="dimmed" size="sm">
              {queue.data?.total}
            </Text>
          </Group>
          {reconnecting && (
            <Text role="status" size="xs" c="dimmed">Восстанавливаем связь с чатом…</Text>
          )}
          <Select
            aria-label="Фильтр по статусу"
            data={options}
            value={status}
            allowDeselect={false}
            onChange={(value) => {
              setStatus(value ?? '');
              setPage(1);
            }}
          />
          <Checkbox
            size="sm"
            label="Только с жалобами"
            checked={complaints}
            onChange={(event) => {
              setComplaints(event.currentTarget.checked);
              setPage(1);
            }}
          />
        </Stack>
        <div className={styles.rows}>
          {queue.isPending && (
            <Center p="xl">
              <Loader size="sm" />
            </Center>
          )}
          {queue.isError && (
            <Alert color="red" m="xs">
              Не удалось обновить очередь.
              <Button size="xs" variant="subtle" onClick={() => queue.refetch()}>
                Повторить
              </Button>
            </Alert>
          )}
          {queue.data?.items.length === 0 && (
            <Text ta="center" p="lg" c="dimmed" size="sm">
              {status || complaints ? 'Нет обращений по выбранным фильтрам' : 'Пока нет обращений'}
            </Text>
          )}
          {queue.data?.items.map((item) => (
            <UnstyledButton
              key={item.id}
              className={styles.row}
              aria-current={item.id === selected?.id}
              onClick={() => setSelected(item)}
            >
              <Group justify="space-between" wrap="nowrap" gap="xs">
                <Text fw={600} size="sm" truncate>
                  {item.patientName}
                </Text>
                <Text size="xs" c="dimmed" style={{ flexShrink: 0 }}>
                  {dayjs(item.updatedAt).format(
                    dayjs(item.updatedAt).isSame(dayjs(), 'day') ? 'HH:mm' : 'DD.MM.YY',
                  )}
                </Text>
              </Group>
              <Text size="sm" lineClamp={2} c="dimmed" my={6}>
                {!item.fromPatient && 'Поддержка · '}
                {item.attachmentType && 'Изображение'}
                {item.attachmentType && item.preview && ' · '}
                {item.feedback && feedbackLabels[item.feedback].label}
                {item.rating && ` · ★ ${item.rating}/5`}
                {item.feedback && item.preview && ' · '}
                {item.preview}
              </Text>
              <Group gap={8}>
                <Text size="xs" c="dimmed">
                  №{item.id}
                </Text>
                <Badge color={statuses[item.status].color} tt="none" size="sm">
                  {statuses[item.status].label}
                </Badge>
                {(item.complained || complaints) && (
                  <Badge color="red" tt="none" size="sm" autoContrast>
                    Жалоба
                  </Badge>
                )}
                {item.fromPatient && item.status !== 'RESOLVED' && item.status !== 'NEW' && (
                  <Text size="xs" fw={600} c="violet">
                    Ждёт ответа
                  </Text>
                )}
              </Group>
            </UnstyledButton>
          ))}
        </div>
        {(page > 1 || (queue.data?.totalPages ?? 1) > 1) && (
          <Group justify="space-between" p="xs">
            <ActionIcon
              variant="default"
              aria-label="Назад"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <IconChevronLeft size={16} />
            </ActionIcon>
            <Text size="sm">Страница {page}</Text>
            <ActionIcon
              variant="default"
              aria-label="Вперёд"
              disabled={page >= (queue.data?.totalPages ?? 1)}
              onClick={() => setPage(page + 1)}
            >
              <IconChevronRight size={16} />
            </ActionIcon>
          </Group>
        )}
      </section>
      {current ? (
        <>
          <section className={styles.dialog}>
            <Group px="md" pt="md" gap="xs" wrap="nowrap">
              <ActionIcon
                className={styles.back}
                aria-label="К обращениям"
                variant="subtle"
                onClick={() => setSelected(null)}
              >
                <IconArrowLeft size={20} />
              </ActionIcon>
              <Text fw={600} flex={1} truncate>
                {current.patientName}
              </Text>
              {compact && (
                <Button
                  size="xs"
                  variant="light"
                  leftSection={<IconUser size={15} />}
                  onClick={() => setShowProfile(true)}
                >
                  Пациент
                </Button>
              )}
            </Group>
            <Conversation key={current.id} id={current.id} request={request} />
          </section>
          {compact ? (
            <Drawer
              opened={showProfile}
              onClose={() => setShowProfile(false)}
              position="right"
              title="Карточка пациента"
            >
              <PatientPanel key={current.id} ticketId={current.id} />
            </Drawer>
          ) : (
            <aside className={styles.profile}>
              <Text fw={600} mb="md">
                Карточка пациента
              </Text>
              <PatientPanel key={current.id} ticketId={current.id} />
            </aside>
          )}
        </>
      ) : (
        <Center className={styles.empty}>
          <Stack align="center" gap="sm">
            <IconMessages size={36} stroke={1.4} color="var(--mantine-color-violet-5)" />
            <Text size="sm" c="dimmed">
              Выберите обращение в очереди
            </Text>
          </Stack>
        </Center>
      )}
    </div>
  );
};
