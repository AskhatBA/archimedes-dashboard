import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Center,
  Divider,
  Drawer,
  Group,
  Loader,
  Stack,
  Text,
} from '@mantine/core';
import {
  IconAlertTriangle,
  IconPencil,
  IconShieldOff,
  IconTrash,
  IconWallet,
} from '@tabler/icons-react';
import dayjs, { type Dayjs } from 'dayjs';
import {
  PATIENT_GENDER_COLORS,
  age,
  formatBirthDate,
  formatPhone,
  genderLabel,
  initials,
  isKnownGender,
} from '../constants';
import { resolveInsuranceErrorMessage } from '../data';
import { usePatientInsurancePrograms } from '../hooks/use-patients';
import type { InsuranceProgram, Patient } from '../types';

type Props = {
  opened: boolean;
  patient: Patient | null;
  onClose: () => void;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
};

const Field = ({ label, value, mono }: { label: string; value: string; mono?: boolean }) => (
  <Stack gap={2}>
    <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
      {label}
    </Text>
    <Text size="sm" ff={mono ? 'monospace' : undefined} style={{ overflowWrap: 'anywhere' }}>
      {value}
    </Text>
  </Stack>
);

/**
 * The insurer's dates are ISO in practice, but it is someone else's API — a `DD.MM.YYYY`
 * string is read too rather than shown as "Invalid Date".
 */
const parseInsurerDate = (value: string | null | undefined): Dayjs | null => {
  if (!value) return null;

  const dotted = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(value);
  const date = dotted ? dayjs(`${dotted[3]}-${dotted[2]}-${dotted[1]}`) : dayjs(value);

  return date.isValid() ? date : null;
};

const formatInsurerDate = (value: string) =>
  parseInsurerDate(value)?.format('D MMM YYYY') ?? (value || '—');

type Validity = { label: string; color: string };

/**
 * Whether the policy is in force today, judged by its dates — the insurer's own `status`
 * is free text and is shown next to it as is.
 */
const validity = (program: InsuranceProgram): Validity | null => {
  const start = parseInsurerDate(program.dateStart);
  const end = parseInsurerDate(program.dateEnd);
  if (!start || !end) return null;

  const today = dayjs();
  if (today.isBefore(start, 'day')) return { label: 'Ещё не начался', color: 'blue' };
  if (today.isAfter(end, 'day')) return { label: 'Истёк', color: 'gray' };
  return { label: 'Действует', color: 'green' };
};

const ProgramCard = ({ program }: { program: InsuranceProgram }) => {
  const state = validity(program);

  return (
    <Card withBorder radius="md" padding="md">
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start">
          <Stack gap={2}>
            <Text fw={600} size="sm">
              {program.title || 'Без названия'}
            </Text>
            {program.code && (
              <Text size="xs" c="dimmed" ff="monospace">
                {program.code}
              </Text>
            )}
          </Stack>
          <Group gap={6} wrap="nowrap">
            {program.isMedAccount && (
              <Badge
                variant="light"
                color="violet"
                leftSection={<IconWallet size={12} />}
              >
                Медсчёт
              </Badge>
            )}
            {state && (
              <Badge variant="light" color={state.color}>
                {state.label}
              </Badge>
            )}
          </Group>
        </Group>

        <Group grow align="flex-start">
          <Field
            label="Период"
            value={`${formatInsurerDate(program.dateStart)} — ${formatInsurerDate(program.dateEnd)}`}
          />
          <Field label="Статус у страховой" value={program.status || '—'} />
        </Group>
        <Group grow align="flex-start">
          <Field label="Номер карты" value={program.cardNo || '—'} mono />
          <Field label="ID программы" value={program.id || '—'} mono />
        </Group>
      </Stack>
    </Card>
  );
};

/** Policies first in force, then upcoming, then expired; the insurer's order within each. */
const STATE_ORDER: Record<string, number> = { Действует: 0, 'Ещё не начался': 1, Истёк: 2 };

const sortPrograms = (programs: InsuranceProgram[]) =>
  programs
    .map((program, index) => ({ program, index, rank: STATE_ORDER[validity(program)?.label ?? ''] ?? 3 }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ program }) => program);

export const InsuranceSection = ({ patientId, ticketId }: { patientId: string; ticketId?: number }) => {
  const { data, isPending, isError, error, refetch, isFetching } =
    usePatientInsurancePrograms(patientId, ticketId);

  return (
    <Stack gap="sm">
      <Group justify="space-between">
        <Text fw={600}>Страховки</Text>
        {data && data.programs.length > 0 && (
          <Text size="sm" c="dimmed">
            {data.programs.length}
          </Text>
        )}
      </Group>

      {isPending && (
        <Center mih={120}>
          <Loader color="violet" size="sm" />
        </Center>
      )}

      {isError && (
        <Alert
          color="red"
          variant="light"
          radius="md"
          icon={<IconAlertTriangle size={18} />}
        >
          <Stack gap={6} align="flex-start">
            <Text size="sm">{resolveInsuranceErrorMessage(error)}</Text>
            <Button
              size="xs"
              variant="light"
              color="red"
              loading={isFetching}
              onClick={() => refetch()}
            >
              Повторить
            </Button>
          </Stack>
        </Alert>
      )}

      {data && !data.isInsured && (
        <Center mih={120}>
          <Stack align="center" gap={6}>
            <IconShieldOff size={28} opacity={0.4} />
            <Text size="sm" c="dimmed" ta="center">
              Страховая не знает этот ИИН — полисов нет
            </Text>
          </Stack>
        </Center>
      )}

      {data && data.isInsured && data.programs.length === 0 && (
        <Text size="sm" c="dimmed">
          Пациент есть у страховой, но программ за ним не числится.
        </Text>
      )}

      {data && data.programs.length > 0 && (
        <Stack gap="sm" style={{ opacity: isFetching ? 0.6 : 1 }}>
          {sortPrograms(data.programs).map((program) => (
            <ProgramCard key={`${program.id}-${program.cardNo}`} program={program} />
          ))}
        </Stack>
      )}

      {data?.beneficiaryId && (
        <Text size="xs" c="dimmed">
          ID у страховой (benId): <Text span ff="monospace">{data.beneficiaryId}</Text>
        </Text>
      )}
    </Stack>
  );
};

/**
 * One patient's card: the profile as we store it plus every policy the insurer holds for
 * them. The policies are read live from the insurer on open — they are not ours to cache
 * in the table.
 */
export const PatientCardDrawer = ({ opened, patient, onClose, onEdit, onDelete }: Props) => (
  <Drawer
    opened={opened}
    onClose={onClose}
    position="right"
    size="lg"
    padding="lg"
    title={
      <Text fw={600} size="lg">
        Карточка пациента
      </Text>
    }
  >
    {patient && (
      <Stack gap="lg">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Group gap="md" wrap="nowrap">
            <Avatar
              color={isKnownGender(patient.gender) ? PATIENT_GENDER_COLORS[patient.gender] : 'gray'}
              radius="xl"
              size={56}
            >
              {initials(patient.fullName)}
            </Avatar>
            <Stack gap={4}>
              <Text fw={700} size="xl">
                {patient.fullName}
              </Text>
              <Group gap={6}>
                <Badge
                  variant="light"
                  radius="sm"
                  color={isKnownGender(patient.gender) ? PATIENT_GENDER_COLORS[patient.gender] : 'gray'}
                >
                  {genderLabel(patient.gender)}
                </Badge>
                {age(patient.birthDate) && (
                  <Text size="sm" c="dimmed">
                    {age(patient.birthDate)}
                  </Text>
                )}
              </Group>
            </Stack>
          </Group>
          <Group gap="xs" wrap="nowrap">
            <Button
              size="xs"
              variant="light"
              color="violet"
              leftSection={<IconPencil size={14} />}
              onClick={() => onEdit(patient)}
            >
              Изменить
            </Button>
            <Button
              size="xs"
              variant="subtle"
              color="red"
              leftSection={<IconTrash size={14} />}
              onClick={() => onDelete(patient)}
            >
              Удалить
            </Button>
          </Group>
        </Group>

        <Card withBorder radius="md" padding="md">
          <Stack gap="md">
            <Group grow align="flex-start">
              <Field label="Фамилия" value={patient.lastName || '—'} />
              <Field label="Имя" value={patient.firstName || '—'} />
              <Field label="Отчество" value={patient.patronymic || '—'} />
            </Group>
            <Group grow align="flex-start">
              <Field label="ИИН" value={patient.iin} mono />
              <Field label="Дата рождения" value={formatBirthDate(patient.birthDate)} />
            </Group>
            <Group grow align="flex-start">
              <Field label="Телефон" value={formatPhone(patient.phone)} />
              <Field label="Email" value={patient.email || '—'} />
            </Group>
            <Group grow align="flex-start">
              <Field label="Приёмы" value={String(patient.appointmentsCount)} />
              <Field label="Возмещения" value={String(patient.refundsCount)} />
            </Group>
            <Divider />
            <Field label="ID пациента в МИС" value={patient.misPatientId || '—'} mono />
            <Field label="ID профиля" value={patient.id} mono />
          </Stack>
        </Card>

        {/* Keyed by patient so a slow answer for the previous row never lands on this one. */}
        <InsuranceSection key={patient.id} patientId={patient.id} />
      </Stack>
    )}
  </Drawer>
);
