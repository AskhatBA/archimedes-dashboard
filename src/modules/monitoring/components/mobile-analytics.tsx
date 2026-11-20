import { useState } from "react";
import {
  Alert,
  Anchor,
  Badge,
  Button,
  Card,
  Center,
  Group,
  Loader,
  ScrollArea,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { LineChart } from "@mantine/charts";
import dayjs from "dayjs";
import { formatNumber as fmt, formatTime } from "../constants";
import { eventLabels, formatDuration, screenLabels } from "../mobile-labels";
import { useMobileAnalytics } from "../hooks/use-monitoring";
import type { Filters, Selection } from "../types";
import { EventDrawer } from "./event-drawer";

export const MobileAnalytics = ({
  filters,
  onUser,
}: {
  filters: Filters;
  onUser: (id: string) => void;
}) => {
  const [platform, setPlatform] = useState<string | null>(null);
  const [version, setVersion] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const { data, isPending, isError, refetch } = useMobileAnalytics(
    filters,
    platform,
    version,
  );
  const open = (options: Selection) =>
    setSelection({
      ...options,
      mobile: true,
      ...(platform && { platform }),
      ...(version && { appVersion: version }),
    });
  const choosePlatform = (value: string | null) => {
    setPlatform(value);
    setSelection(null);
  };
  const chooseVersion = (value: string | null) => {
    setVersion(value);
    setSelection(null);
  };
  const step = data?.bucket === "day" ? 86400_000 : 3600_000;
  const offset = 5 * 3600_000;
  const timeline = [];
  if (data) {
    const points = new Map(
      data.timeline.map((row) => [Date.parse(row.time), row]),
    );
    for (
      let time =
        Math.floor((Date.parse(data.from) + offset) / step) * step - offset;
      time < Date.parse(data.to);
      time += step
    ) {
      const point = points.get(time);
      timeline.push({
        label: dayjs(time)
          .tz("Asia/Almaty")
          .format(data.bucket === "day" ? "DD.MM" : "HH:mm"),
        views: point?.views ?? 0,
        sessions: point?.sessions ?? 0,
        errors: point?.errors ?? 0,
      });
    }
  }
  return (
    <Stack gap="lg">
      <Card withBorder radius="lg" padding="lg">
        <Group justify="space-between" align="flex-end">
          <Group align="flex-end">
            <Select
              label="Платформа"
              placeholder="iOS и Android"
              clearable
              value={platform}
              onChange={choosePlatform}
              data={[
                { value: "ios", label: "iOS" },
                { value: "android", label: "Android" },
              ]}
              w={180}
            />
            <Select
              label="Версия приложения"
              placeholder="Все версии"
              clearable
              searchable
              value={version}
              onChange={chooseVersion}
              data={data?.versionOptions ?? (version ? [version] : [])}
              w={240}
            />
          </Group>
          <Button
            variant="light"
            onClick={() => open({ title: "История мобильных событий" })}
          >
            История событий
          </Button>
        </Group>
      </Card>
      {isPending && (
        <Center mih={220}>
          <Loader aria-label="Загрузка мобильной аналитики" />
        </Center>
      )}
      {isError && (
        <Alert color="red" title="Не удалось загрузить мобильную аналитику">
          <Button variant="subtle" onClick={() => refetch()}>
            Повторить
          </Button>
        </Alert>
      )}
      {data && (
        <>
          <Group justify="space-between">
            <Group gap="xs">
              <Badge
                variant="light"
                color={data.environment === "production" ? "teal" : "gray"}
              >
                {data.environment}
              </Badge>
              <Text size="xs" c="dimmed">
                {formatTime(data.from)} — {formatTime(data.to)} · Алматы
              </Text>
            </Group>
            <Text size="xs" c="dimmed">
              Хранение: {data.collection.retentionDays} дней
            </Text>
          </Group>
          {(data.collection.dropped > 0 ||
            data.collection.writeFailures > 0) && (
            <Alert color="orange" title="Сбор событий неполный">
              С запуска этого экземпляра backend потеряно событий:{" "}
              {fmt(data.collection.dropped)}. Сбоев записи:{" "}
              {fmt(data.collection.writeFailures)}.
            </Alert>
          )}
          <SimpleGrid cols={{ base: 1, xs: 2, xl: 4 }} spacing="md">
            {[
              {
                label: "Сессии",
                value: fmt(data.summary.sessions),
                hint: "Запуск, смена аккаунта или 30 минут в фоне",
              },
              {
                label: "Активные пользователи",
                value: fmt(data.summary.users),
                hint: "Уникальные подтверждённые аккаунты",
              },
              {
                label: "Просмотры экранов",
                value: fmt(data.summary.views),
                hint: `Активное время: ${formatDuration(data.summary.engagementMs)}`,
              },
              {
                label: "Ошибки приложения",
                value: fmt(data.summary.errors),
                hint: `Отдельно сетевых сбоев: ${fmt(data.summary.networkErrors)}`,
              },
            ].map((metric) => (
              <Card key={metric.label} withBorder radius="lg" padding="lg">
                <Text size="sm" c="dimmed">
                  {metric.label}
                </Text>
                <Text
                  size="28px"
                  fw={700}
                  my="xs"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {metric.value}
                </Text>
                <Text size="xs" c="dimmed">
                  {metric.hint}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
          {data.summary.sessions === 0 && (
            <Alert color="gray" title="Мобильных событий пока нет">
              Установите обновлённую сборку приложения. Debug-сборка отправляет
              события только в локальный backend; release — в production.
            </Alert>
          )}
          <Text size="sm" c="dimmed">
            Учитывается только время открытого приложения. Сессий с анонимными
            событиями: {fmt(data.summary.anonymousSessions)} — они могут также
            содержать события после входа. Ошибки здесь — обработанные
            JS-ошибки; нативные падения остаются в Crashlytics.
          </Text>
          <Card withBorder radius="lg" padding="lg">
            <Stack gap="lg">
              <Title order={3} size="h4">
                Активность приложения
              </Title>
              <LineChart
                h={240}
                data={timeline}
                dataKey="label"
                withLegend
                withDots={false}
                curveType="linear"
                gridAxis="y"
                series={[
                  {
                    name: "views",
                    label: "Просмотры экранов",
                    color: "violet.6",
                  },
                  {
                    name: "sessions",
                    label: "Активные сессии",
                    color: "teal.7",
                  },
                  { name: "errors", label: "JS-ошибки", color: "red.6" },
                ]}
              />
              <Text size="xs" c="dimmed">
                Время — Алматы. Одна сессия может присутствовать в нескольких
                интервалах графика.
              </Text>
            </Stack>
          </Card>
          <Card withBorder radius="lg" padding="lg">
            <Stack gap="md">
              <Title order={3} size="h4">
                Экраны
              </Title>
              <Text size="sm" c="dimmed">
                До 100 экранов по просмотрам. Среднее время — полученное
                активное время / число просмотров; открытый экран передаёт время
                раз в минуту.
              </Text>
              {!data.screens.length ? (
                <Text c="dimmed">Просмотров за этот период нет.</Text>
              ) : (
                <ScrollArea>
                  <Table miw={730} verticalSpacing="sm" highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Экран</Table.Th>
                        <Table.Th>Просмотры</Table.Th>
                        <Table.Th>Сессии</Table.Th>
                        <Table.Th>Пользователи</Table.Th>
                        <Table.Th>Среднее время</Table.Th>
                        <Table.Th>JS-ошибки</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {data.screens.map((row) => (
                        <Table.Tr key={row.screen}>
                          <Table.Td>
                            <Anchor
                              component="button"
                              ta="left"
                              onClick={() =>
                                open({
                                  title: screenLabels[row.screen] ?? row.screen,
                                  screen: row.screen,
                                })
                              }
                            >
                              {screenLabels[row.screen] ?? row.screen}
                            </Anchor>
                          </Table.Td>
                          <Table.Td>{fmt(row.views)}</Table.Td>
                          <Table.Td>{fmt(row.sessions)}</Table.Td>
                          <Table.Td>{fmt(row.users)}</Table.Td>
                          <Table.Td>
                            {row.views
                              ? formatDuration(row.engagementMs / row.views)
                              : "—"}
                          </Table.Td>
                          <Table.Td>{fmt(row.errors)}</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </ScrollArea>
              )}
            </Stack>
          </Card>
          <Card withBorder radius="lg" padding="lg">
            <Stack gap="md">
              <Title order={3} size="h4">
                Ключевые действия
              </Title>
              <Text size="sm" c="dimmed">
                События, подтверждённые мобильным интерфейсом. Это отдельные
                клиентские сигналы; они не прибавляются к backend-результатам
                операций.
              </Text>
              {!data.actions.length ? (
                <Text c="dimmed">Действий за этот период нет.</Text>
              ) : (
                <ScrollArea>
                  <Table miw={530} verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Действие</Table.Th>
                        <Table.Th>События</Table.Th>
                        <Table.Th>Сессии</Table.Th>
                        <Table.Th>Пользователи</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {data.actions.map((row) => (
                        <Table.Tr key={row.eventName}>
                          <Table.Td>
                            {eventLabels[row.eventName] ?? row.eventName}
                          </Table.Td>
                          <Table.Td>{fmt(row.count)}</Table.Td>
                          <Table.Td>{fmt(row.sessions)}</Table.Td>
                          <Table.Td>{fmt(row.users)}</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </ScrollArea>
              )}
            </Stack>
          </Card>
          <Card withBorder radius="lg" padding="lg">
            <Stack gap="md">
              <Title order={3} size="h4">
                Версии и платформы
              </Title>
              <Text size="sm" c="dimmed">
                До 100 сочетаний по числу сессий. Нажмите версию, чтобы
                отфильтровать всю мобильную аналитику.
              </Text>
              {!data.versions.length ? (
                <Text c="dimmed">Данных о версиях пока нет.</Text>
              ) : (
                <ScrollArea>
                  <Table miw={710} verticalSpacing="sm" highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Платформа</Table.Th>
                        <Table.Th>Версия</Table.Th>
                        <Table.Th>Сессии</Table.Th>
                        <Table.Th>Пользователи</Table.Th>
                        <Table.Th>JS-ошибки</Table.Th>
                        <Table.Th>Сетевые сбои</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {data.versions.map((row) => (
                        <Table.Tr key={`${row.platform}-${row.appVersion}`}>
                          <Table.Td>
                            <Badge variant="light" color="gray">
                              {row.platform === "ios"
                                ? "iOS"
                                : row.platform === "android"
                                  ? "Android"
                                  : "Неизвестно"}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            {row.appVersion ? (
                              <Anchor
                                component="button"
                                ta="left"
                                onClick={() => {
                                  choosePlatform(row.platform);
                                  chooseVersion(row.appVersion);
                                }}
                              >
                                {row.appVersion}
                              </Anchor>
                            ) : (
                              "Неизвестно"
                            )}
                          </Table.Td>
                          <Table.Td>{fmt(row.sessions)}</Table.Td>
                          <Table.Td>{fmt(row.users)}</Table.Td>
                          <Table.Td>{fmt(row.errors)}</Table.Td>
                          <Table.Td>{fmt(row.networkErrors)}</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </ScrollArea>
              )}
            </Stack>
          </Card>
        </>
      )}
      <EventDrawer
        filters={filters}
        selection={selection}
        onClose={() => setSelection(null)}
        onUser={(id) => {
          onUser(id);
          setSelection(null);
        }}
        onRequest={(requestId) =>
          setSelection({ title: "События запроса", requestId })
        }
        onSession={(id) =>
          open({ title: "События мобильной сессии", sessionId: id })
        }
      />
    </Stack>
  );
};
