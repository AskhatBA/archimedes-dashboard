import { Payments } from '@/modules/payments';
import { DashboardShell } from '@/shared/ui';

export const PaymentsScreen = () => (
  <DashboardShell title="История оплат">
    <Payments />
  </DashboardShell>
);
