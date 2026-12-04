export type PaymentPurpose = 'MED_ACCOUNT_TOPUP' | 'APPOINTMENT' | 'PAID_PROGRAM';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';

export type PaymentRefund = {
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
};

export type Payment = {
  id: string;
  purpose: PaymentPurpose;
  pgPaymentId: string | null;
  amount: number;
  status: PaymentStatus;
  description: string;
  createdAt: string;
  payerName: string | null;
  payerPhone: string;
  needsReview: boolean;
  refund: PaymentRefund | null;
};

export type PaymentHistory = {
  items: Payment[];
  total: number;
  page: number;
  totalPages: number;
};
