export type Flow = "login" | "appointment" | "payment" | "compensation";
export type Filters = {
  hours: number;
  to: string;
  flow: Flow | null;
  userId: string;
};
export type Summary = {
  requests: number;
  failed: number;
  serverErrors: number;
  rejected: number;
  networkErrors: number;
  backendErrors: number;
  affectedUsers: number;
};
export type Endpoint = {
  method: string;
  route: string;
  flow: Flow | null;
  requests: number;
  failed: number;
  serverErrors: number;
  rejected: number;
  errorRate: number;
  p95Ms: number | null;
};
export type Overview = {
  auth: { successful: number; rejected: number; otpRequests: number };
  bookings: { created: number; cancelled: number };
  from: string;
  to: string;
  environment: string;
  bucket: "hour" | "day";
  summary: Summary;
  timeline: {
    time: string;
    requests: number;
    failed: number;
    networkErrors: number;
  }[];
  endpoints: Endpoint[];
  flows: {
    flow: Flow;
    requests: number;
    failed: number;
    networkErrors: number;
    affectedUsers: number;
  }[];
  payments: { status: string; count: number; postSuccessErrors: number }[];
  compensation: { state: string; count: number }[];
  collection: {
    startedAt: string | null;
    lastStoredAt: string | null;
    dropped: number;
    writeFailures: number;
    buffered: number;
    retentionDays: number;
  };
};
export type Issue = {
  fingerprint: string;
  kind: string;
  message: string;
  code: string;
  component: string | null;
  route: string | null;
  method: string | null;
  occurrences: number;
  users: number;
  firstSeen: string;
  lastSeen: string;
};
export type MonitoringEvent = {
  eventName: string | null;
  screen: string | null;
  platform: string | null;
  attributes: Record<string, number | boolean> | null;
  id: string;
  occurredAt: string;
  kind: string;
  source: string;
  environment: string;
  requestId: string | null;
  userId: string | null;
  sessionId: string | null;
  method: string | null;
  route: string | null;
  flow: Flow | null;
  statusCode: number | null;
  durationMs: number | null;
  failed: boolean;
  code: string | null;
  component: string | null;
  message: string | null;
  stack: string | null;
  appVersion: string | null;
};
export type EventPage = { items: MonitoringEvent[]; nextCursor: string | null };
export type Selection = {
  mobile?: boolean;
  platform?: string;
  appVersion?: string;
  sessionId?: string;
  screen?: string;
  title: string;
  fingerprint?: string;
  route?: string;
  method?: string;
  requestId?: string;
};

export type MobileAnalyticsData = {
  environment: string;
  collection: Overview["collection"];
  from: string;
  to: string;
  bucket: "hour" | "day";
  versionOptions: string[];
  summary: {
    sessions: number;
    users: number;
    anonymousSessions: number;
    views: number;
    engagementMs: number;
    actions: number;
    errors: number;
    networkErrors: number;
  };
  timeline: {
    time: string;
    sessions: number;
    users: number;
    views: number;
    errors: number;
  }[];
  screens: {
    screen: string;
    views: number;
    sessions: number;
    users: number;
    engagementMs: number;
    errors: number;
  }[];
  actions: {
    eventName: string;
    count: number;
    sessions: number;
    users: number;
  }[];
  versions: {
    platform: string | null;
    appVersion: string | null;
    sessions: number;
    users: number;
    views: number;
    errors: number;
    networkErrors: number;
  }[];
};
