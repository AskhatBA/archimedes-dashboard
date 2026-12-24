import { Alert, Button, Center, Divider, Group, Loader, Stack, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/api';
import { age, formatBirthDate, formatPhone, genderLabel } from '../constants';
import type { PatientResponse } from '../types';
import { InsuranceSection } from './patient-card-drawer';

export const SupportPatientPanel = ({ ticketId }: { ticketId: number }) => {
  const {
    data: patient,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ['support-profile', ticketId],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PatientResponse>(
        `/support/tickets/${ticketId}/patient`,
      );
      return data.patient;
    },
    gcTime: 0,
  });
  if (isPending)
    return (
      <Center p="xl">
        <Loader size="sm" />
      </Center>
    );
  if (!patient)
    return (
      <Alert color="red">
        Не удалось загрузить профиль.
        <Button variant="subtle" size="xs" onClick={() => refetch()}>
          Повторить
        </Button>
      </Alert>
    );

  const fields = [
    ['Телефон', formatPhone(patient.phone)],
    ['ИИН', patient.iin],
    ['Email', patient.email || '—'],
    ['Дата рождения', formatBirthDate(patient.birthDate)],
    ['Приёмы', patient.appointmentsCount],
    ['Возмещения', patient.refundsCount],
  ];
  return (
    <Stack gap="md" style={{ overflowWrap: 'anywhere' }}>
      <Stack gap={4}>
        <Text fw={650}>{patient.fullName}</Text>
        <Text c="dimmed" size="sm">
          {[genderLabel(patient.gender), age(patient.birthDate)].filter(Boolean).join(' · ')}
        </Text>
      </Stack>
      <Stack gap={8}>
        {fields.map(([label, value]) => (
          <Group key={label} gap={4} justify="space-between">
            <Text c="dimmed" size="sm">
              {label}
            </Text>
            <Text size="sm" fw={500}>
              {value}
            </Text>
          </Group>
        ))}
        <Text c="dimmed" size="xs">
          ID пациента в МИС
        </Text>
        <Text size="xs" mt={-6}>
          {patient.misPatientId}
        </Text>
        <Text c="dimmed" size="xs">
          ID профиля
        </Text>
        <Text size="xs" mt={-6}>
          {patient.id}
        </Text>
      </Stack>
      <Divider />
      <InsuranceSection patientId={patient.id} ticketId={ticketId} />
    </Stack>
  );
};
