/** A figure for the period and for the equally long stretch right before it. */
export type Comparison = {
  current: number;
  previous: number;
};

export type OverviewPeriod = 7 | 30 | 90;

export type RevenuePurpose = 'APPOINTMENT' | 'PAID_PROGRAM' | 'MED_ACCOUNT_TOPUP';

export type AttentionKey =
  | 'PAYMENTS_UNFULFILLED'
  | 'APPOINTMENT_REFUNDS_OPEN'
  | 'TOPUPS_NOT_CREDITED'
  | 'PROGRAM_ORDERS_NEW'
  | 'SUPPORT_UNANSWERED'
  | 'FISCAL_RECEIPTS_FAILED';

export type AttentionItem = {
  key: AttentionKey;
  count: number;
  /** When the first of them appeared; `null` for an empty queue. */
  oldestAt: string | null;
};

export type Revenue = Comparison & {
  byPurpose: { purpose: RevenuePurpose; amount: number; count: number }[];
  /** Returned for cancelled visits in the period. Not subtracted from `current`. */
  refunded: number;
};

export type Bookings = Comparison & {
  telemedicine: number;
  paid: number;
  cancelled: number;
};

export type DailyStats = {
  /** Clinic day, `YYYY-MM-DD`. */
  date: string;
  newPatients: number;
  bookings: number;
  refundRequests: number;
  revenue: Record<RevenuePurpose, number> | null;
};

export type TodayVisits = {
  total: number;
  remaining: number;
  telemedicine: number;
  cancelled: number;
};

export type WeekDay = { date: string; inPerson: number; telemedicine: number };

/** Payload of `GET /stats/overview`. */
export type OverviewStats = {
  totalPatients: number;
  totalRefundRequests: number;
  acceptedRefunds: number;
  totalAppointments: number;
  period: { days: OverviewPeriod; from: string; to: string };
  newPatients: Comparison;
  bookings: Bookings;
  refundRequests: Comparison & { accepted: number };
  /** `null` for staff without access to "История оплат". */
  revenue: Revenue | null;
  daily: DailyStats[];
  today: TodayVisits;
  week: WeekDay[];
  /** Only the queues this account has access to, empty ones included. */
  attention: AttentionItem[];
};

export type OverviewStatsResponse = OverviewStats & { success: boolean };
