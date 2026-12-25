import { Center, Loader, Stack, Text } from '@mantine/core';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { canAccess, dashboardPages, firstPage, type DashboardPage } from '@/shared/lib';
import { AccountsScreen } from '@/screens/accounts';
import { OverviewScreen } from '@/screens/overview';
import { MonitoringScreen } from '@/screens/monitoring';
import { AppointmentsScreen } from '@/screens/appointments';
import { AuthAttemptsScreen } from '@/screens/auth-attempts';
import { BroadcastsScreen } from '@/screens/broadcasts';
import { CheckupsScreen } from '@/screens/checkups';
import { LogsScreen } from '@/screens/app-logs';
import { MedAccountScreen } from '@/screens/med-account';
import { PatientsScreen } from '@/screens/patients';
import { ProgramOrdersScreen } from '@/screens/program-orders';
import { PaymentScreen } from '@/screens/payment';
import { PaymentsScreen } from '@/screens/payments';
import { RefundsScreen } from '@/screens/refunds';
import { PaymentResultScreen } from '@/screens/payment-result';
import { SupportScreen } from '@/screens/support';
import { SignInScreen } from '@/screens/sign-in';
import { useAdminSession } from '@/modules/auth';

const screens = {
  OVERVIEW: OverviewScreen,
  SUPPORT: SupportScreen,
  PATIENTS: PatientsScreen,
  APPOINTMENTS: AppointmentsScreen,
  CHECKUPS: CheckupsScreen,
  PROGRAM_ORDERS: ProgramOrdersScreen,
  MED_ACCOUNT: MedAccountScreen,
  PAYMENTS: PaymentsScreen,
  REFUNDS: RefundsScreen,
  BROADCASTS: BroadcastsScreen,
  AUTH_ATTEMPTS: AuthAttemptsScreen,
  LOGS: LogsScreen,
  MONITORING: MonitoringScreen,
  ACCOUNTS: AccountsScreen,
};

const Protected = ({ page }: { page: DashboardPage }) => {
  const { user, isAuthenticated, isChecking } = useAdminSession();

  if (isChecking) {
    return (
      <Center h="100svh">
        <Stack align="center" gap="sm">
          <Loader color="violet" />
          <Text size="sm" c="dimmed">
            Проверяем доступ…
          </Text>
        </Stack>
      </Center>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/sign-in" replace />;
  }

  if (!canAccess(user, page)) {
    return <Navigate to={firstPage(user) ?? '/sign-in'} replace />;
  }

  return <Outlet context={user} />;
};

export const AppRouter = () => (
  <Routes>
    <Route path="/sign-in" element={<SignInScreen />} />
    <Route path="/payment" element={<PaymentScreen />} />
    {/* FreedomPay sends the payer back here with pg_order_id in the query string. */}
    <Route path="/payment/success" element={<PaymentResultScreen outcome="success" />} />
    <Route path="/payment/failure" element={<PaymentResultScreen outcome="failure" />} />
    {dashboardPages.map(({ id, to }) => (
      <Route key={id} element={<Protected page={id} />}>
        <Route path={to} Component={screens[id]} />
      </Route>
    ))}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
