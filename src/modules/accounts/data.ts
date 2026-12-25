import { isAxiosError } from 'axios';
import type { DashboardModule } from '@/shared/lib';

export const moduleDescriptions: Record<DashboardModule, string> = {
  OVERVIEW: 'Сводная статистика',
  SUPPORT: 'Чаты и карточки заявителей',
  PATIENTS: 'Просмотр, правка и удаление профилей',
  APPOINTMENTS: 'Просмотр записей на приём',
  CHECKUPS: 'Управление каталогом',
  PROGRAM_ORDERS: 'Обработка заказов',
  MED_ACCOUNT: 'Суммы и обработка пополнений',
  PAYMENTS: 'Просмотр и экспорт в Excel',
  REFUNDS: 'Заявки на возмещение',
  BROADCASTS: 'Push-уведомления всем пациентам',
  AUTH_ATTEMPTS: 'История входов пациентов',
  LOGS: 'Журнал запросов сервера',
  MONITORING: 'Ошибки и аналитика',
};

const messages: Record<string, string> = {
  DASHBOARD_LOGIN_TAKEN: 'Этот логин уже занят. Укажите другой.',
  INVALID_DASHBOARD_LOGIN: 'Проверьте логин или email.',
  INVALID_DASHBOARD_MODULES: 'Выберите хотя бы один доступный модуль.',
  DASHBOARD_ACCOUNT_NOT_FOUND: 'Аккаунт не найден. Обновите список.',
};

export const accountError = (error: unknown) => {
  const code = isAxiosError(error) && error.response?.data?.message;
  return (
    messages[code] ?? 'Не удалось сохранить изменения. Проверьте соединение и повторите попытку.'
  );
};
