import { useEffect, useState } from "react";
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
  Switch,
  Table,
  Tabs,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { LineChart } from "@mantine/charts";
import { useDebouncedValue } from "@mantine/hooks";
import {
  IconAlertTriangle,
  IconRefresh,
  IconSearch,
} from "@tabler/icons-react";
import { EventDrawer } from "./components/event-drawer";
import { MobileAnalytics } from "./components/mobile-analytics";
import {
  flowLabels,
  formatNumber as fmt,
  formatTime,
  kindLabels,
  rate,
  timelineOf,
  uuidPattern,
} from "./constants";
import { useMonitoring } from "./hooks/use-monitoring";
import type { Filters, Flow, Selection } from "./types";

const flowOptions = Object.entries(flowLabels).map(([value, label]) => ({
  value,
  label,
}));
const statusLabels: Record<string, string> = {
  SUCCESS: "Оплачены",
  PENDING: "Ожидают оплаты",
  FAILED: "Не прошли",
  CANCELLED: "Отменены",
  accepted: "Приняты страховой",
  failed: "Отказ при отправке",
  unknown: "Результат неизвестен",
};

export const Monitoring = () => {
  const [section, setSection] = useState("backend");
  const [hours, setHours] = useState("24");
  const [flow, setFlow] = useState<Flow | null>(null);
  const [user, setUser] = useState("");
  const [userId] = useDebouncedValue(user.trim(), 400);
  const [to, setTo] = useState(() => new Date().toISOString());
  const [live, setLive] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const validUser = !userId || uuidPattern.test(userId);
  const filters: Filters = { hours: Number(hours), to, flow, userId };
  const { data, isPending, isError, isFetching, refetch } = useMonitoring(
    filters,
    validUser && section === "backend",
  );
  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(
      () => setTo(new Date().toISOString()),
      30_000,
    );
    return () => window.clearInterval(timer);
  }, [live]);
  const refresh = () => setTo(new Date().toISOString());
  const chooseFlow = (value: Flow | null) => {
    setFlow(value);
    setSelection(null);
  };

  return (
    <Stack gap="lg">
      <Card withBorder radius="lg" padding="lg">
        <Group justify="space-between" align="flex-end" gap="md">
          <Group align="flex-end" gap="sm">
            <Select
              label="Период"
              value={hours}
              onChange={(value) => {
                setHours(value ?? "24");
                setSelection(null);
              }}
              allowDeselect={false}
              data={[
                { value: "1", label: "Последний час" },
                { value: "24", label: "24 часа" },
                { value: "168", label: "7 дней" },
                { value: "720", label: "30 дней" },
              ]}
              w={160}
            />
            <Select
              label="Сценарий"
              placeholder="Все сценарии"
              clearable
              value={flow}
              onChange={(value) => chooseFlow(value as Flow | null)}
              data={flowOptions}
              w={210}
            />
            <TextInput
              label="Пользователь"
              placeholder="User ID"
              leftSection={<IconSearch size={16} />}
              value={user}
              onChange={(event) => {
                setUser(event.currentTarget.value);
                setSelection(null);
              }}
              error={!validUser ? "Введите UUID пользователя" : undefined}
              style={{ minWidth: 220 }}
            />
          </Group>
          <Group gap="md">
            <Switch
              label="Обновлять каждые 30 с"
              checked={live}
              onChange={(event) => setLive(event.currentTarget.checked)}
            />
            <Button
              variant="default"
              leftSection={<IconRefresh size={16} />}
              loading={isFetching}
              onClick={refresh}
            >
              Обновить
            </Button>
          </Group>
        </Group>
      </Card>

      <Tabs
        value={section}
        onChange={(value) => {
          setSection(value ?? "backend");
          setSelection(null);
        }}
      >
        <Tabs.List>
          <Tabs.Tab value="backend">Backend и API</Tabs.Tab>
          <Tabs.Tab value="mobile">Мобильное приложение</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="mobile" pt="lg">
          {validUser && section === "mobile" && (
            <MobileAnalytics filters={filters} onUser={setUser} />
          )}
        </Tabs.Panel>
        <Tabs.Panel value="backend" pt="lg">
          <Stack gap="lg">
            {validUser && section === "backend" && isPending && (
              <Center mih={300}>
                <Loader aria-label="Загрузка мониторинга" />
              </Center>
            )}
            {validUser && section === "backend" && isError && (
              <Alert
                color="red"
                title="Не удалось загрузить мониторинг"
                icon={<IconAlertTriangle size={18} />}
              >
                <Stack gap="sm" align="flex-start">
                  <Text size="sm">
                    Проверьте доступность backend и применение миграции
                    мониторинга.
                  </Text>
                  <Button variant="light" color="red" onClick={() => refetch()}>
                    Повторить
                  </Button>
                </Stack>
              </Alert>
            )}

            {validUser && section === "backend" && data && (
              <>
                <Group justify="space-between" gap="xs">
                  <Group gap="xs">
                    <Badge
                      variant="light"
                      color={
                        data.environment === "production" ? "teal" : "gray"
                      }
                    >
                      {data.environment}
                    </Badge>
                    <Text size="xs" c="dimmed">
                      {formatTime(data.from)} — {formatTime(data.to)} · Алматы
                    </Text>
                  </Group>
                  <Text size="xs" c="dimmed">
                    Хранение событий: {data.collection.retentionDays} дней
                  </Text>
                </Group>
                {(data.collection.dropped > 0 ||
                  data.collection.writeFailures > 0) && (
                  <Alert
                    color="orange"
                    title="Часть диагностических событий потеряна"
                  >
                    С запуска этого экземпляра backend потеряно событий:{" "}
                    {fmt(data.collection.dropped)}. Сбоев записи:{" "}
                    {fmt(data.collection.writeFailures)}. Статистика может быть
                    неполной.
                  </Alert>
                )}
                <SimpleGrid cols={{ base: 1, xs: 2, xl: 4 }} spacing="md">
                  {[
                    {
                      label: "Запросы API",
                      value: fmt(data.summary.requests),
                      hint: "По одному результату на попытку",
                      color: undefined,
                    },
                    {
                      label: "Неуспешные запросы",
                      value: rate(data.summary.failed, data.summary.requests),
                      hint: `${fmt(data.summary.failed)} запросов · ${fmt(data.summary.serverErrors)} с HTTP 5xx`,
                      color: data.summary.failed ? "red" : undefined,
                    },
                    {
                      label: "Backend-ошибки",
                      value: fmt(data.summary.backendErrors),
                      hint: "Включая сервисы и фоновые задачи",
                      color: data.summary.backendErrors ? "red" : undefined,
                    },
                    {
                      label: "Затронутые пользователи",
                      value: fmt(data.summary.affectedUsers),
                      hint: `Без анонимных · сетевых сбоев: ${fmt(data.summary.networkErrors)}`,
                      color: undefined,
                    },
                  ].map((metric) => (
                    <Card
                      key={metric.label}
                      withBorder
                      radius="lg"
                      padding="lg"
                    >
                      <Text size="sm" c="dimmed">
                        {metric.label}
                      </Text>
                      <Text
                        size="28px"
                        fw={700}
                        c={metric.color}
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
                {data.summary.requests === 0 &&
                  data.summary.backendErrors === 0 &&
                  data.summary.networkErrors === 0 && (
                    <Alert color="gray" title="За этот период событий нет">
                      Сбор начинается после обновления backend. Сетевые сбои
                      появятся после установки новой версии приложения.
                      Исторические логи автоматически не пересчитываются.
                    </Alert>
                  )}
                <Card withBorder radius="lg" padding="lg">
                  <Stack gap="lg">
                    <Group justify="space-between">
                      <Title order={3} size="h4">
                        Запросы и ошибки во времени
                      </Title>
                      <Text size="xs" c="dimmed">
                        {data.bucket === "hour" ? "По часам" : "По дням"} ·
                        Алматы
                      </Text>
                    </Group>
                    <LineChart
                      h={240}
                      data={timelineOf(data)}
                      dataKey="label"
                      withLegend
                      withDots={false}
                      curveType="linear"
                      tickLine="y"
                      gridAxis="y"
                      series={[
                        {
                          name: "requests",
                          label: "Все запросы API",
                          color: "violet.6",
                        },
                        {
                          name: "failed",
                          label: "Неуспешные запросы",
                          color: "red.6",
                        },
                        {
                          name: "networkErrors",
                          label: "Сетевые сбои приложения",
                          color: "orange.7",
                        },
                      ]}
                    />
                  </Stack>
                </Card>
                <Card withBorder radius="lg" padding="lg">
                  <Stack gap="md">
                    <Title order={3} size="h4">
                      Сценарии
                    </Title>
                    <Text size="sm" c="dimmed">
                      Статистика API-операций, включая повторные попытки. Доля
                      сбоев рассчитывается по ответам backend; сетевые сбои
                      показаны отдельно.
                    </Text>
                    <ScrollArea>
                      <Table miw={690} verticalSpacing="sm" highlightOnHover>
                        <Table.Thead>
                          <Table.Tr>
                            <Table.Th>Сценарий</Table.Th>
                            <Table.Th>Запросы</Table.Th>
                            <Table.Th>Неуспешные</Table.Th>
                            <Table.Th>Доля сбоев</Table.Th>
                            <Table.Th>Сеть</Table.Th>
                            <Table.Th>Пользователи со сбоями</Table.Th>
                          </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                          {flowOptions
                            .filter((item) => !flow || item.value === flow)
                            .map((item) => {
                              const stats = data.flows.find(
                                (row) => row.flow === item.value,
                              );
                              return (
                                <Table.Tr key={item.value}>
                                  <Table.Td>
                                    <Anchor
                                      component="button"
                                      onClick={() =>
                                        chooseFlow(item.value as Flow)
                                      }
                                    >
                                      {item.label}
                                    </Anchor>
                                  </Table.Td>
                                  <Table.Td>
                                    {fmt(stats?.requests ?? 0)}
                                  </Table.Td>
                                  <Table.Td>{fmt(stats?.failed ?? 0)}</Table.Td>
                                  <Table.Td>
                                    {rate(
                                      stats?.failed ?? 0,
                                      stats?.requests ?? 0,
                                    )}
                                  </Table.Td>
                                  <Table.Td>
                                    {fmt(stats?.networkErrors ?? 0)}
                                  </Table.Td>
                                  <Table.Td>
                                    {fmt(stats?.affectedUsers ?? 0)}
                                  </Table.Td>
                                </Table.Tr>
                              );
                            })}
                        </Table.Tbody>
                      </Table>
                    </ScrollArea>
                    <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
                      <Stack gap="xs">
                        <Text fw={600} size="sm">
                          Вход и регистрация
                        </Text>
                        <Group gap="xs">
                          <Badge variant="light" color="teal">
                            Успешные входы: {fmt(data.auth.successful)}
                          </Badge>
                          <Badge variant="light" color="red">
                            Отклонённые попытки: {fmt(data.auth.rejected)}
                          </Badge>
                          <Badge variant="light" color="gray">
                            Запросы OTP: {fmt(data.auth.otpRequests)}
                          </Badge>
                        </Group>
                        <Text size="xs" c="dimmed">
                          По журналу авторизации. Ошибки включают запрос кода и
                          регистрацию; обновление токена не считается новым
                          входом.
                        </Text>
                      </Stack>
                      <Stack gap="xs">
                        <Text fw={600} size="sm">
                          Запись на приём
                        </Text>
                        <Group gap="xs">
                          <Badge variant="light" color="teal">
                            Создано записей: {fmt(data.bookings.created)}
                          </Badge>
                          <Badge variant="light" color="gray">
                            Из них отменено: {fmt(data.bookings.cancelled)}
                          </Badge>
                        </Group>
                        <Text size="xs" c="dimmed">
                          Сохранённые записи, в том числе созданные после
                          оплаты. Ошибки бронирования — в таблице API и списке
                          проблем.
                        </Text>
                      </Stack>
                      <Stack gap="xs">
                        <Text fw={600} size="sm">
                          Результаты оплаты
                        </Text>
                        <Group gap="xs">
                          {["SUCCESS", "PENDING", "FAILED", "CANCELLED"].map(
                            (status) => (
                              <Badge
                                key={status}
                                variant="light"
                                color={
                                  status === "FAILED"
                                    ? "red"
                                    : status === "SUCCESS"
                                      ? "teal"
                                      : "gray"
                                }
                              >
                                {statusLabels[status]}:{" "}
                                {fmt(
                                  data.payments.find((p) => p.status === status)
                                    ?.count ?? 0,
                                )}
                              </Badge>
                            ),
                          )}
                        </Group>
                        <Text
                          size="xs"
                          c={
                            data.payments.some((p) => p.postSuccessErrors)
                              ? "red"
                              : "dimmed"
                          }
                        >
                          Ошибки после успешной оплаты:{" "}
                          {fmt(
                            data.payments.reduce(
                              (sum, p) => sum + p.postSuccessErrors,
                              0,
                            ),
                          )}
                        </Text>
                      </Stack>
                      <Stack gap="xs">
                        <Text fw={600} size="sm">
                          Отправка заявок на возмещение
                        </Text>
                        <Group gap="xs">
                          {["accepted", "failed", "unknown"].map((state) => (
                            <Badge
                              key={state}
                              variant="light"
                              color={
                                state === "failed"
                                  ? "red"
                                  : state === "accepted"
                                    ? "teal"
                                    : "gray"
                              }
                            >
                              {statusLabels[state]}:{" "}
                              {fmt(
                                data.compensation.find((c) => c.state === state)
                                  ?.count ?? 0,
                              )}
                            </Badge>
                          ))}
                        </Group>
                        <Text size="xs" c="dimmed">
                          Принятие заявки страховой не означает выплату
                          возмещения.
                        </Text>
                      </Stack>
                    </SimpleGrid>
                    <Text size="xs" c="dimmed">
                      Результаты операций — текущие статусы записей, созданных в
                      выбранный период, с учётом фильтра пользователя. Фильтр
                      сценария к ним не применяется.
                    </Text>
                  </Stack>
                </Card>
                <Card withBorder radius="lg" padding="lg">
                  <Tabs defaultValue="issues">
                    <Tabs.List mb="md">
                      <Tabs.Tab value="issues">Ошибки</Tabs.Tab>
                      <Tabs.Tab value="api">API</Tabs.Tab>
                    </Tabs.List>
                    <Tabs.Panel value="issues">
                      <Stack gap="sm">
                        <Text size="sm" c="dimmed">
                          До 50 самых частых проблем. Повторные логи одной
                          проблемы в одном запросе объединены. Backend и API —
                          отдельные представления сбоя, их количества не
                          суммируются.
                        </Text>
                        {!data.issues.length ? (
                          <Text py="xl" ta="center" c="dimmed">
                            Ошибок по выбранным фильтрам нет.
                          </Text>
                        ) : (
                          <ScrollArea>
                            <Table
                              miw={780}
                              verticalSpacing="sm"
                              highlightOnHover
                            >
                              <Table.Thead>
                                <Table.Tr>
                                  <Table.Th>Проблема</Table.Th>
                                  <Table.Th>Источник</Table.Th>
                                  <Table.Th>Возникновения</Table.Th>
                                  <Table.Th>Пользователи</Table.Th>
                                  <Table.Th>Последний раз</Table.Th>
                                </Table.Tr>
                              </Table.Thead>
                              <Table.Tbody>
                                {data.issues.map((issue) => (
                                  <Table.Tr
                                    key={`${issue.kind}-${issue.fingerprint}`}
                                  >
                                    <Table.Td maw={400}>
                                      <Anchor
                                        component="button"
                                        ta="left"
                                        size="sm"
                                        style={{ overflowWrap: "anywhere" }}
                                        onClick={() =>
                                          setSelection({
                                            title: issue.message,
                                            fingerprint: issue.fingerprint,
                                          })
                                        }
                                      >
                                        {issue.message}
                                      </Anchor>
                                    </Table.Td>
                                    <Table.Td>
                                      <Badge
                                        variant="light"
                                        color={
                                          issue.kind === "client_error"
                                            ? "orange"
                                            : "red"
                                        }
                                      >
                                        {kindLabels[issue.kind]}
                                      </Badge>
                                    </Table.Td>
                                    <Table.Td>
                                      {fmt(issue.occurrences)}
                                    </Table.Td>
                                    <Table.Td>{fmt(issue.users)}</Table.Td>
                                    <Table.Td>
                                      {formatTime(issue.lastSeen)}
                                    </Table.Td>
                                  </Table.Tr>
                                ))}
                              </Table.Tbody>
                            </Table>
                          </ScrollArea>
                        )}
                      </Stack>
                    </Tabs.Panel>
                    <Tabs.Panel value="api">
                      <Stack gap="sm">
                        <Text size="sm" c="dimmed">
                          До 100 endpoint’ов, сначала с наибольшим количеством
                          сбоев. p95 — время, в которое уложились 95% запросов.
                          HTTP 4xx показаны отдельно от 5xx.
                        </Text>
                        {!data.endpoints.length ? (
                          <Text py="xl" ta="center" c="dimmed">
                            API-запросов по выбранным фильтрам нет.
                          </Text>
                        ) : (
                          <ScrollArea>
                            <Table
                              miw={870}
                              verticalSpacing="sm"
                              highlightOnHover
                            >
                              <Table.Thead>
                                <Table.Tr>
                                  <Table.Th>Endpoint</Table.Th>
                                  <Table.Th>Запросы</Table.Th>
                                  <Table.Th>Сбои</Table.Th>
                                  <Table.Th>Доля</Table.Th>
                                  <Table.Th>5xx</Table.Th>
                                  <Table.Th>4xx</Table.Th>
                                  <Table.Th>p95</Table.Th>
                                </Table.Tr>
                              </Table.Thead>
                              <Table.Tbody>
                                {data.endpoints.map((endpoint) => (
                                  <Table.Tr
                                    key={`${endpoint.method} ${endpoint.route}`}
                                  >
                                    <Table.Td>
                                      <Anchor
                                        component="button"
                                        ta="left"
                                        size="sm"
                                        onClick={() =>
                                          setSelection({
                                            title: `${endpoint.method} ${endpoint.route}`,
                                            route: endpoint.route,
                                            method: endpoint.method,
                                          })
                                        }
                                      >
                                        {endpoint.method} {endpoint.route}
                                      </Anchor>
                                    </Table.Td>
                                    <Table.Td>
                                      {fmt(endpoint.requests)}
                                    </Table.Td>
                                    <Table.Td>{fmt(endpoint.failed)}</Table.Td>
                                    <Table.Td>
                                      <Text
                                        size="sm"
                                        c={endpoint.failed ? "red" : "dimmed"}
                                      >
                                        {endpoint.errorRate.toLocaleString(
                                          "ru-RU",
                                        )}
                                        %
                                      </Text>
                                    </Table.Td>
                                    <Table.Td>
                                      {fmt(endpoint.serverErrors)}
                                    </Table.Td>
                                    <Table.Td>
                                      {fmt(endpoint.rejected)}
                                    </Table.Td>
                                    <Table.Td style={{ whiteSpace: "nowrap" }}>
                                      {endpoint.p95Ms === null
                                        ? "—"
                                        : `${fmt(endpoint.p95Ms)} мс`}
                                    </Table.Td>
                                  </Table.Tr>
                                ))}
                              </Table.Tbody>
                            </Table>
                          </ScrollArea>
                        )}
                      </Stack>
                    </Tabs.Panel>
                  </Tabs>
                </Card>
              </>
            )}
          </Stack>
        </Tabs.Panel>
      </Tabs>
      <EventDrawer
        filters={filters}
        selection={selection}
        onClose={() => setSelection(null)}
        onRequest={(requestId) =>
          setSelection({ title: "События запроса", requestId })
        }
        onUser={(id) => {
          setUser(id);
          setSelection(null);
        }}
      />
    </Stack>
  );
};
