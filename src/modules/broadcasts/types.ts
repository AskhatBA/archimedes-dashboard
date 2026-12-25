export type BroadcastStatus = 'PENDING' | 'SENDING' | 'COMPLETED' | 'FAILED';

export type Broadcast = {
  id: string;
  title: string;
  message: string;
  status: BroadcastStatus;
  /** Devices registered when the broadcast was created. */
  deviceCount: number;
  /** Devices Firebase accepted the push for — not proof that anyone saw it. */
  successCount: number;
  failureCount: number;
  error: string | null;
  createdBy: string | null;
  createdAt: string;
  finishedAt: string | null;
};

export type BroadcastListResponse = {
  items: Broadcast[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type BroadcastAudience = {
  devices: number;
  users: number;
  ios: number;
  android: number;
  isPushConfigured: boolean;
};

export type BroadcastText = {
  title: string;
  message: string;
};
