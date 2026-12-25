import type { BroadcastStatus } from './types';

export const BROADCAST_PAGE_SIZE = 10;

// Both limits are the backend's. The app shows three lines of a message in its
// notification list, so a longer text would not be read anyway.
export const TITLE_MAX_LENGTH = 65;
export const MESSAGE_MAX_LENGTH = 240;

export const STATUS_LABELS: Record<BroadcastStatus, string> = {
  PENDING: 'В очереди',
  SENDING: 'Отправляется',
  COMPLETED: 'Отправлена',
  FAILED: 'Остановлена',
};

export const STATUS_COLORS: Record<BroadcastStatus, string> = {
  PENDING: 'gray',
  SENDING: 'blue',
  COMPLETED: 'teal',
  FAILED: 'red',
};

export const isActive = (status: BroadcastStatus) =>
  status === 'PENDING' || status === 'SENDING';

const plural = new Intl.PluralRules('ru-RU');

export const formatCount = (count: number, forms: { one: string; few: string; many: string }) => {
  const rule = plural.select(count);
  const word = rule === 'one' || rule === 'few' ? forms[rule] : forms.many;
  return `${count.toLocaleString('ru-RU')} ${word}`;
};

export const DEVICES = { one: 'устройство', few: 'устройства', many: 'устройств' };
export const PATIENTS = { one: 'пациента', few: 'пациентов', many: 'пациентов' };
