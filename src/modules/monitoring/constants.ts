import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import type { Flow, Overview } from "./types";

dayjs.extend(utc);
dayjs.extend(timezone);
export const flowLabels: Record<Flow, string> = {
  login: "Вход",
  appointment: "Запись на приём",
  payment: "Оплата",
  compensation: "Возмещение",
};
export const kindLabels: Record<string, string> = {
  request: "API",
  backend_error: "Backend",
  client_error: "Сеть приложения",
  mobile_error: "Ошибка приложения",
  mobile_session: "Сессия",
  mobile_screen: "Экран",
  mobile_action: "Действие",
};
export const formatNumber = (n: number) => n.toLocaleString("ru-RU");
export const formatTime = (date: string) =>
  dayjs(date).tz("Asia/Almaty").format("DD.MM, HH:mm:ss");
export const rate = (failed: number, total: number) =>
  total
    ? `${((100 * failed) / total).toLocaleString("ru-RU", { maximumFractionDigits: 2 })}%`
    : "—";
export const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const timelineOf = (data: Overview) => {
  const step = data.bucket === "hour" ? 3600_000 : 86400_000;
  const offset = 5 * 3600_000;
  const start =
    Math.floor((Date.parse(data.from) + offset) / step) * step - offset;
  const values = new Map(
    data.timeline.map((row) => [Date.parse(row.time), row]),
  );
  const result = [];
  for (let time = start; time < Date.parse(data.to); time += step) {
    const row = values.get(time);
    result.push({
      label: dayjs(time)
        .tz("Asia/Almaty")
        .format(data.bucket === "hour" ? "HH:mm" : "DD.MM"),
      requests: row?.requests ?? 0,
      failed: row?.failed ?? 0,
      networkErrors: row?.networkErrors ?? 0,
    });
  }
  return result;
};
