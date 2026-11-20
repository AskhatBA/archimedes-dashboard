import {
  Alert,
  Anchor,
  Badge,
  Button,
  Code,
  Divider,
  Drawer,
  Group,
  Loader,
  Stack,
  Text,
} from "@mantine/core";
import { Link } from "react-router-dom";
import { formatTime, kindLabels } from "../constants";
import { eventLabels, screenLabels, formatDuration } from "../mobile-labels";
import { useMonitoringEvents } from "../hooks/use-monitoring";
import type { Filters, Selection } from "../types";

export const EventDrawer = ({
  filters,
  selection,
  onClose,
  onRequest,
  onUser,
  onSession,
}: {
  filters: Filters;
  selection: Selection | null;
  onClose: () => void;
  onRequest: (id: string) => void;
  onUser: (id: string) => void;
  onSession?: (id: string) => void;
}) => {
  const query = useMonitoringEvents(filters, selection);
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <Drawer
      opened={!!selection}
      onClose={onClose}
      position="right"
      size="xl"
      title={selection?.title ?? "События"}
    >
      <Stack gap="lg">
        <Text size="sm" c="dimmed">
          События за выбранный период, новые сверху. Время — Алматы.
        </Text>
        {query.isPending && <Loader aria-label="Загрузка событий" />}
        {query.isError && (
          <Alert color="red" title="Не удалось загрузить события">
            <Button variant="subtle" onClick={() => query.refetch()}>
              Повторить
            </Button>
          </Alert>
        )}
        {!query.isPending && !query.isError && !items.length && (
          <Text c="dimmed">Событий за этот период нет.</Text>
        )}
        {items.map((event) => (
          <Stack key={event.id} gap="xs">
            <Group justify="space-between">
              <Group gap="xs">
                <Badge color={event.failed ? "red" : "teal"} variant="light">
                  {kindLabels[event.kind] ?? event.kind}
                </Badge>
                {event.statusCode !== null && (
                  <Badge color="gray" variant="outline">
                    HTTP {event.statusCode}
                  </Badge>
                )}
              </Group>
              <Text size="xs" c="dimmed">
                {formatTime(event.occurredAt)}
              </Text>
            </Group>
            <Text size="sm" fw={600}>
              {event.eventName
                ? `${eventLabels[event.eventName] ?? event.eventName}${event.screen ? ` · ${screenLabels[event.screen] ?? event.screen}` : ""}${event.code ? ` · ${event.code}` : ""}`
                : (event.message ?? `${event.method} ${event.route}`)}
            </Text>
            <Group gap="xs">
              {event.durationMs !== null && (
                <Text size="xs">
                  {event.eventName === "screen_engagement"
                    ? formatDuration(event.durationMs)
                    : `${event.durationMs} мс`}
                </Text>
              )}
              {event.appVersion && (
                <Text size="xs" c="dimmed">
                  {event.appVersion}
                </Text>
              )}
              {event.component && (
                <Text size="xs" c="dimmed">
                  {event.component}
                </Text>
              )}
            </Group>
            {event.userId ? (
              <Anchor
                component="button"
                ta="left"
                size="xs"
                onClick={() => onUser(event.userId!)}
              >
                Пользователь: {event.userId}
              </Anchor>
            ) : (
              <Text size="xs" c="dimmed">
                Пользователь не определён
              </Text>
            )}
            {event.sessionId && (
              <Text size="xs" c="dimmed" style={{ overflowWrap: "anywhere" }}>
                {onSession ? (
                  <Anchor
                    component="button"
                    size="xs"
                    ta="left"
                    style={{ overflowWrap: "anywhere" }}
                    onClick={() => onSession(event.sessionId!)}
                  >
                    Сессия: {event.sessionId}
                  </Anchor>
                ) : (
                  `Сессия: ${event.sessionId}`
                )}
              </Text>
            )}
            {event.requestId && (
              <Stack gap={4}>
                <Code style={{ overflowWrap: "anywhere" }}>
                  {event.requestId}
                </Code>
                <Group gap="md">
                  {!selection?.requestId && (
                    <Anchor
                      component="button"
                      size="xs"
                      onClick={() => onRequest(event.requestId!)}
                    >
                      Все события запроса
                    </Anchor>
                  )}
                  <Anchor
                    component={Link}
                    to={`/logs?search=${encodeURIComponent(event.requestId)}`}
                    size="xs"
                  >
                    Открыть логи запроса
                  </Anchor>
                </Group>
              </Stack>
            )}
            {event.attributes && Object.keys(event.attributes).length > 0 && (
              <Code block>{JSON.stringify(event.attributes, null, 2)}</Code>
            )}
            {event.stack && (
              <Code block style={{ overflowX: "auto" }}>
                {event.stack}
              </Code>
            )}
            <Divider mt="sm" />
          </Stack>
        ))}
        {query.hasNextPage && (
          <Button
            variant="light"
            loading={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            Показать ещё
          </Button>
        )}
      </Stack>
    </Drawer>
  );
};
