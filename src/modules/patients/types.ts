export type PatientGender = 'M' | 'F';

export type Patient = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  patronymic: string;
  fullName: string;
  /** Stored as the mobile app sent it — `YYYY-MM-DD`, not an ISO timestamp. */
  birthDate: string;
  gender: string;
  iin: string;
  misPatientId: string;
  phone: string;
  email: string | null;
  appointmentsCount: number;
  refundsCount: number;
};

export type PatientListResponse = {
  success: boolean;
  items: Patient[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type PatientFilters = {
  page: number;
  limit: number;
  search: string;
  gender: PatientGender | null;
};

export type PatientResponse = {
  success: boolean;
  patient: Patient;
};

/**
 * What `PATCH /patient/admin/patients/:id` accepts — any subset of it. The phone is not
 * here on purpose: it is the account's login, and the backend refuses to change it.
 */
export type PatientUpdatePayload = {
  firstName?: string;
  lastName?: string;
  patronymic?: string;
  iin?: string;
};

export type PatientFormValues = {
  lastName: string;
  firstName: string;
  patronymic: string;
  iin: string;
};

/** One policy as the insurer's `/v3/client/programs` lists it — passed through as is. */
export type InsuranceProgram = {
  id: string;
  code: string;
  title: string;
  /** The insurer's own status text, not an enum of ours. */
  status: string;
  cardNo: string;
  dateStart: string;
  dateEnd: string;
  /** The programme that carries the patient's medical account (медсчёт). */
  isMedAccount: boolean;
};

export type PatientInsuranceProgramsResponse = {
  success: boolean;
  /** `false` — the insurer does not know this IIN at all, so there is no policy. */
  isInsured: boolean;
  beneficiaryId: string | null;
  programs: InsuranceProgram[];
};
