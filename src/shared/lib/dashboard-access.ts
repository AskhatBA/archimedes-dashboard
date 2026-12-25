import {
  IconActivityHeartbeat,
  IconCalendarStats,
  IconCash,
  IconClipboardHeart,
  IconCreditCard,
  IconHeadset,
  IconLayoutDashboard,
  IconListSearch,
  IconShieldLock,
  IconShoppingCart,
  IconSpeakerphone,
  IconUserHeart,
  IconUsersGroup,
  IconWallet,
} from '@tabler/icons-react';
import type { AdminUser } from './auth-store';

// The same ordered list drives navigation, landing pages and the access form.
export const dashboardModules = [
  { id: 'OVERVIEW', label: 'Обзор', icon: IconLayoutDashboard, to: '/' },
  { id: 'SUPPORT', label: 'Поддержка', icon: IconHeadset, to: '/support' },
  { id: 'PATIENTS', label: 'Пациенты', icon: IconUserHeart, to: '/patients' },
  { id: 'APPOINTMENTS', label: 'Приёмы', icon: IconCalendarStats, to: '/appointments' },
  { id: 'CHECKUPS', label: 'Чек-апы', icon: IconClipboardHeart, to: '/checkups' },
  {
    id: 'PROGRAM_ORDERS',
    label: 'Платные программы',
    icon: IconShoppingCart,
    to: '/program-orders',
  },
  { id: 'MED_ACCOUNT', label: 'Медсчёт', icon: IconWallet, to: '/med-account' },
  { id: 'PAYMENTS', label: 'История оплат', icon: IconCreditCard, to: '/payments' },
  { id: 'REFUNDS', label: 'Возмещения', icon: IconCash, to: '/refunds' },
  { id: 'BROADCASTS', label: 'Рассылки', icon: IconSpeakerphone, to: '/broadcasts' },
  { id: 'AUTH_ATTEMPTS', label: 'Попытки входа', icon: IconShieldLock, to: '/auth-attempts' },
  { id: 'LOGS', label: 'Логи', icon: IconListSearch, to: '/logs' },
  { id: 'MONITORING', label: 'Мониторинг', icon: IconActivityHeartbeat, to: '/monitoring' },
] as const;

export const dashboardPages = [
  ...dashboardModules,
  { id: 'ACCOUNTS', label: 'Аккаунты', icon: IconUsersGroup, to: '/accounts' },
] as const;

export type DashboardModule = (typeof dashboardModules)[number]['id'];
export type DashboardPage = (typeof dashboardPages)[number]['id'];

export const canAccess = (user: AdminUser, page: DashboardPage) => {
  if (user.role === 'ADMIN') return true;
  if (page === 'ACCOUNTS') return false;
  // Older API responses omitted modules. Never add these defaults to an explicit selection.
  if (!user.modules) {
    return (
      (user.role === 'ACCOUNTANT' && page === 'PAYMENTS') ||
      (user.role === 'SUPPORT_MANAGER' && page === 'SUPPORT')
    );
  }
  return user.modules.includes(page);
};

export const firstPage = (user: AdminUser) =>
  dashboardModules.find(({ id }) => canAccess(user, id))?.to;
