import {
  IconAlertTriangle,
  IconHeadset,
  IconReceiptOff,
  IconReceiptRefund,
  IconShoppingCart,
  IconWallet,
  type Icon,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { dashboardPages, type DashboardPage } from '@/shared/lib';
import type { AttentionKey, OverviewPeriod, RevenuePurpose } from './types';

dayjs.extend(relativeTime);

export const PERIOD_OPTIONS: { value: `${OverviewPeriod}`; label: string }[] = [
  { value: '7', label: '7 дней' },
  { value: '30', label: '30 дней' },
  { value: '90', label: '90 дней' },
];

/** Bottom of the stack first. The colours are set in `dashboard.module.css`. */
export const REVENUE_SERIES: { name: RevenuePurpose; label: string; color: string }[] = [
  { name: 'APPOINTMENT', label: 'Приёмы', color: 'var(--overview-violet)' },
  { name: 'PAID_PROGRAM', label: 'Программы', color: 'var(--overview-orange)' },
  { name: 'MED_ACCOUNT_TOPUP', label: 'Медсчёт', color: 'var(--overview-teal)' },
];

type AttentionMeta = {
  label: string;
  /** What to do about it, or what the count covers. */
  hint: string;
  icon: Icon;
  /** Something has already gone wrong, as opposed to a queue that is simply not worked yet. */
  failed: boolean;
  /** The page the queue is worked on. Queues without one are handled outside the dashboard. */
  page?: DashboardPage;
};

export const ATTENTION: Record<AttentionKey, AttentionMeta> = {
  PAYMENTS_UNFULFILLED: {
    label: 'Оплачено, но не оформлено',
    hint: 'Платежи за выбранный период',
    icon: IconAlertTriangle,
    failed: true,
    page: 'PAYMENTS',
  },
  APPOINTMENT_REFUNDS_OPEN: {
    label: 'Возвраты за отмены',
    hint: 'Проверьте в кабинете FreedomPay',
    icon: IconReceiptRefund,
    failed: true,
  },
  TOPUPS_NOT_CREDITED: {
    label: 'Пополнения не зачислены',
    hint: 'Деньги не дошли до медсчёта',
    icon: IconWallet,
    failed: true,
    page: 'MED_ACCOUNT',
  },
  FISCAL_RECEIPTS_FAILED: {
    label: 'Чеки не пробиты',
    hint: 'Webkassa вернула ошибку',
    icon: IconReceiptOff,
    failed: true,
  },
  PROGRAM_ORDERS_NEW: {
    label: 'Новые заявки на программы',
    hint: 'Оплачены, никто не взял в работу',
    icon: IconShoppingCart,
    failed: false,
    page: 'PROGRAM_ORDERS',
  },
  SUPPORT_UNANSWERED: {
    label: 'Обращения ждут ответа',
    hint: 'Последним написал пациент',
    icon: IconHeadset,
    failed: false,
    page: 'SUPPORT',
  },
};

export const pathOf = (page: DashboardPage | undefined) =>
  dashboardPages.find(({ id }) => id === page)?.to;

const compact = new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 });

export const formatCount = (value: number) => value.toLocaleString('ru-RU');
export const formatAmount = (value: number) => `₸${Math.round(value).toLocaleString('ru-RU')}`;
export const formatCompact = (value: number) => compact.format(value);
export const formatDay = (date: string) => dayjs(date).format('D MMM');

export const shareOf = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0;

/** Russian counts need three forms: 1 приём, 2 приёма, 5 приёмов. */
export const pluralize = (count: number, [one, few, many]: [string, string, string]) => {
  const mod100 = count % 100;
  const mod10 = count % 10;

  if (mod100 >= 11 && mod100 <= 14) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;

  return many;
};
