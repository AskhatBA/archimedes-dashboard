import type { PaymentPurpose, PaymentStatus } from './types';

export const PAYMENT_PURPOSE_LABELS: Record<PaymentPurpose, string> = {
  MED_ACCOUNT_TOPUP: 'Медсчёт',
  APPOINTMENT: 'Приёмы',
  PAID_PROGRAM: 'Программы',
};

export const PAYMENT_STATUSES: Record<PaymentStatus, { label: string; color: string }> = {
  SUCCESS: { label: 'Оплачен', color: 'green' },
  PENDING: { label: 'Ожидает оплаты', color: 'orange' },
  FAILED: { label: 'Не прошёл', color: 'red' },
  CANCELLED: { label: 'Отменён', color: 'gray' },
};
