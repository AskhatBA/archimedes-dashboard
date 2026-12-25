import { Broadcasts } from '@/modules/broadcasts';
import { DashboardShell } from '@/shared/ui';

export const BroadcastsScreen = () => (
  <DashboardShell title="Рассылки" subtitle="Push-уведомления на все устройства с приложением">
    <Broadcasts />
  </DashboardShell>
);
