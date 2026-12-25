import { Accounts } from '@/modules/accounts';
import { DashboardShell } from '@/shared/ui';

export const AccountsScreen = () => (
  <DashboardShell
    title="Аккаунты"
    subtitle="Только суперадмин может создавать аккаунты сотрудников, менять права и выдавать новые пароли."
  >
    <Accounts />
  </DashboardShell>
);
