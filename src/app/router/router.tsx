import { Center, Loader, Stack, Text } from '@mantine/core';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { OverviewScreen } from '@/screens/overview';
import { MonitoringScreen } from '@/screens/monitoring';
import { AppointmentsScreen } from '@/screens/appointments';
import { AuthAttemptsScreen } from '@/screens/auth-attempts';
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

const Protected = ({ also }: { also?: 'ACCOUNTANT' | 'SUPPORT_MANAGER' }) => {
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

  if (user.role === 'SUPPORT_MANAGER' && also !== user.role) {
    return <Navigate to="/support" replace />;
  }

  if (user.role === 'ACCOUNTANT' && also !== user.role) {
    return <Navigate to="/payments" replace />;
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
    <Route element={<Protected />}>
      <Route path="/" element={<OverviewScreen />} />
      <Route path="/patients" element={<PatientsScreen />} />
      <Route path="/appointments" element={<AppointmentsScreen />} />
      <Route path="/checkups" element={<CheckupsScreen />} />
      <Route path="/med-account" element={<MedAccountScreen />} />
      <Route path="/program-orders" element={<ProgramOrdersScreen />} />
      <Route path="/refunds" element={<RefundsScreen />} />
      <Route path="/auth-attempts" element={<AuthAttemptsScreen />} />
      <Route path="/logs" element={<LogsScreen />} />
      <Route path="/monitoring" element={<MonitoringScreen />} />
    </Route>
    <Route element={<Protected also="SUPPORT_MANAGER" />}>
      <Route path="/support" element={<SupportScreen />} />
    </Route>
    <Route element={<Protected also="ACCOUNTANT" />}>
      <Route path="/payments" element={<PaymentsScreen />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
