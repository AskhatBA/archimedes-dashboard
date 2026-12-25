import { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Center,
  Group,
  Loader,
  Modal,
  Rating,
  Select,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { IconSend } from '@tabler/icons-react';
import { isAxiosError } from 'axios';
import dayjs from 'dayjs';
import { useChangeTicket, useThread } from '../hooks/use-support';
import { SupportError, type SupportRequest } from '../hooks/use-support-socket';
import { feedbackLabels, statuses, type Status } from '../types';
import { MessageImage } from './message-image';
import styles from '../support.module.css';

const options = Object.entries(statuses).map(([value, { label }]) => ({
  value,
  label,
  disabled: value === 'NEW',
}));

const isConflict = (error: Error) =>
  error instanceof SupportError ? error.status === 409 : isAxiosError(error) && error.response?.status === 409;

export const Conversation = ({ id, request }: { id: number; request: SupportRequest }) => {
  const [draft, setDraft] = useState('');
  const [closingVersion, setClosingVersion] = useState<number | null>(null);
  const thread = useThread(id, request);
  const change = useChangeTicket(id, request);
  const ticket = thread.data?.pages[0].ticket;
  if (!ticket)
    return thread.isPending ? (
      <Center flex={1}>
        <Loader />
      </Center>
    ) : (
      <Alert color="red" m="md">
        Не удалось открыть переписку.
        <Button size="xs" variant="subtle" onClick={() => thread.refetch()}>
          Повторить
        </Button>
      </Alert>
    );

  const resolved = ticket.status === 'RESOLVED';
  const send = () => {
    if (change.isPending || !draft.trim() || resolved) return;
    change.mutate(
      { text: draft.trim(), version: ticket.version },
      {
        onSuccess: () => setDraft(''),
      },
    );
  };
  const setStatus = (status: string | null) => {
    if (!status || status === ticket.status) return;
    if (status === 'RESOLVED') setClosingVersion(ticket.version);
    else change.mutate({ status: status as Status, version: ticket.version });
  };

  return (
    <>
      <Group px="md" py="sm" justify="space-between" gap="xs">
        <Text size="sm" c="dimmed">
          Обращение №{id}
        </Text>
        {resolved ? (
          <Badge color="teal" tt="none">
            Решено
          </Badge>
        ) : (
          <Select
            size="xs"
            w={174}
            aria-label="Статус обращения"
            allowDeselect={false}
            data={options}
            value={ticket.status}
            onChange={setStatus}
            disabled={change.isPending}
          />
        )}
      </Group>
      <div className={styles.messages} aria-label="Переписка">
        {thread.data?.pages
          .flatMap((page) => page.messages)
          .map((message) => (
            <div className={styles.bubble} data-staff={!message.fromPatient} key={message.id}>
              {message.attachmentType?.startsWith('image/') && (
                <MessageImage ticketId={id} messageId={message.id} />
              )}
              {message.feedback && (
                <Group gap="xs" mb={message.text ? 6 : 0}>
                  <Badge color={feedbackLabels[message.feedback].color} tt="none" autoContrast>
                    {feedbackLabels[message.feedback].label}
                  </Badge>
                  {message.rating && (
                    <Rating
                      readOnly
                      value={message.rating}
                      aria-label={`Оценка ${message.rating} из 5`}
                    />
                  )}
                </Group>
              )}
              {message.text && (
                <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                  {message.text}
                </Text>
              )}
              <Text size="xs" mt={4} c="dimmed" ta="right">
                {message.fromPatient ? 'Пациент' : 'Поддержка'} ·{' '}
                {dayjs(message.createdAt).format('DD.MM.YY HH:mm')}
              </Text>
            </div>
          ))}
        {thread.hasNextPage && (
          <Button
            variant="subtle"
            size="xs"
            style={{ flexShrink: 0 }}
            loading={thread.isFetchingNextPage}
            onClick={() => thread.fetchNextPage()}
          >
            Ранее
          </Button>
        )}
      </div>
      {thread.isError && (
        <Alert color="orange">
          Не удалось обновить переписку.
          <Button variant="subtle" size="xs" onClick={() => thread.refetch()}>
            Повторить
          </Button>
        </Alert>
      )}
      {change.isError && (
        <Alert color="red" withCloseButton onClose={change.reset}>
          {isConflict(change.error)
            ? 'Обращение изменилось. Проверьте новые сообщения и статус.'
            : 'Изменения не подтверждены. Проверьте переписку перед повторной отправкой.'}
        </Alert>
      )}
      {resolved ? (
        <Text c="dimmed" p="md" size="sm" ta="center">
          Обращение решено {dayjs(ticket.resolvedAt).format('DD.MM.YYYY в HH:mm')}
        </Text>
      ) : (
        <Group p="md" align="flex-end" wrap="nowrap" gap="sm">
          <Textarea
            flex={1}
            autosize
            minRows={2}
            maxRows={5}
            maxLength={4000}
            placeholder="Ответ пациенту"
            aria-label="Ответ пациенту"
            value={draft}
            readOnly={change.isPending}
            onChange={(e) => setDraft(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
          />
          <Button
            onClick={send}
            disabled={!draft.trim() || change.isPending}
            loading={change.isPending && 'text' in change.variables}
            aria-label="Отправить"
            px="sm"
          >
            <IconSend size={18} />
          </Button>
        </Group>
      )}
      <Modal
        opened={closingVersion !== null}
        onClose={() => setClosingVersion(null)}
        title="Завершить обращение?"
        centered
        size="sm"
      >
        <Stack>
          <Text size="sm">
            Переписка останется в истории. Пациент сможет оставить отзыв, вернуть обращение
            в работу или создать новое.
          </Text>
          {draft.trim() && (
            <Text size="sm" c="orange">
              Черновик ответа не отправлен.
            </Text>
          )}
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setClosingVersion(null)}>
              Отмена
            </Button>
            <Button
              onClick={() => {
                if (closingVersion !== null)
                  change.mutate({ status: 'RESOLVED', version: closingVersion });
                setClosingVersion(null);
              }}
            >
              Завершить
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
};
