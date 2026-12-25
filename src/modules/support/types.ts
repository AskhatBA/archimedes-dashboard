export type Status = 'NEW' | 'IN_PROGRESS' | 'WAITING_FOR_PATIENT' | 'RESOLVED';

export const statuses: Record<Status, { label: string; color: string }> = {
  NEW: { label: 'Новое', color: 'blue' },
  IN_PROGRESS: { label: 'В работе', color: 'violet' },
  WAITING_FOR_PATIENT: { label: 'Ждём пациента', color: 'orange' },
  RESOLVED: { label: 'Решено', color: 'teal' },
};

export const feedbackLabels = {
  REVIEW: { label: 'Отзыв', color: 'yellow' },
  COMPLAINT: { label: 'Жалоба', color: 'red' },
  UNRESOLVED: { label: 'Проблема не решена', color: 'orange' },
};

type MessageDetails = {
  attachmentType?: string | null;
  feedback: keyof typeof feedbackLabels | null;
  rating: number | null;
};

export type Ticket = {
  id: number;
  version: number;
  status: Status;
  updatedAt: string;
  resolvedAt: string | null;
  complained: boolean;
};

export type QueueItem = Ticket & MessageDetails & {
  patientName: string;
  preview: string;
  fromPatient: boolean;
};

export type Queue = { items: QueueItem[]; total: number; totalPages: number };

export type Thread = {
  ticket: Ticket;
  messages: (MessageDetails & {
    id: number;
    text: string;
    createdAt: string;
    fromPatient: boolean;
  })[];
  nextBefore: number | null;
};
