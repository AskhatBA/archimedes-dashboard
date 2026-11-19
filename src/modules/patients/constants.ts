import dayjs from 'dayjs';
import type { PatientGender } from './types';

export const PATIENT_GENDER_LABELS: Record<PatientGender, string> = {
  M: 'Мужской',
  F: 'Женский',
};

export const PATIENT_GENDER_OPTIONS = Object.entries(PATIENT_GENDER_LABELS).map(
  ([value, label]) => ({ value, label }),
);

export const PATIENT_GENDER_COLORS: Record<PatientGender, string> = {
  M: 'blue',
  F: 'pink',
};

export const PATIENT_PAGE_SIZE = 20;

/** The backend only ever stores `M`/`F`, but the column is a plain string. */
export const isKnownGender = (gender: string): gender is PatientGender =>
  gender === 'M' || gender === 'F';

export const genderLabel = (gender: string) =>
  isKnownGender(gender) ? PATIENT_GENDER_LABELS[gender] : gender;

/** `87775710058` -> `+7 777 571 00 58`; anything unexpected is shown as stored. */
export const formatPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 11) return phone;

  return `+7 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9)}`;
};

/** `Иванов Иван` -> `ИИ`. Falls back to a single letter for one-word names. */
export const initials = (fullName: string) =>
  fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

const YEAR_FORMS = ['год', 'года', 'лет'] as const;

/** Russian needs three forms: 21 год, 22 года, 25 лет. */
const yearsLabel = (years: number) => {
  const mod100 = years % 100;
  const mod10 = years % 10;
  if (mod100 >= 11 && mod100 <= 14) return YEAR_FORMS[2];
  if (mod10 === 1) return YEAR_FORMS[0];
  if (mod10 >= 2 && mod10 <= 4) return YEAR_FORMS[1];
  return YEAR_FORMS[2];
};

export const age = (birthDate: string) => {
  const date = dayjs(birthDate);
  if (!date.isValid()) return null;

  const years = dayjs().diff(date, 'year');
  return `${years} ${yearsLabel(years)}`;
};

export const formatBirthDate = (birthDate: string) => {
  const date = dayjs(birthDate);
  return date.isValid() ? date.format('D MMM YYYY') : birthDate;
};
