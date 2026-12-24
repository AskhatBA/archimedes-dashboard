import { SupportPatientPanel } from '@/modules/patients';
import { SupportInbox } from '@/modules/support';
import { DashboardShell } from '@/shared/ui';

export const SupportScreen = () => (
  <DashboardShell title="Поддержка пациентов">
    <SupportInbox PatientPanel={SupportPatientPanel} />
  </DashboardShell>
);
