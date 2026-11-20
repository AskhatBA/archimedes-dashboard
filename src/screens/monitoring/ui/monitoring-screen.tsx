import { Monitoring } from "@/modules/monitoring";
import { DashboardShell } from "@/shared/ui";

export const MonitoringScreen = () => (
  <DashboardShell
    title="Мониторинг"
    subtitle="Состояние backend и API, активность и ошибки мобильного приложения"
  >
    <Monitoring />
  </DashboardShell>
);
