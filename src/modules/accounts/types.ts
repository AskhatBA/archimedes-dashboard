import type { DashboardModule } from '@/shared/lib';

export type Account = {
  id: string;
  login: string;
  modules: DashboardModule[];
  enabled: boolean;
};

export type Credentials = {
  account: Account;
  password: string;
};
