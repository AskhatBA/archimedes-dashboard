import type { ReactNode } from 'react';
import { Card, Stack, Text, Title } from '@mantine/core';

type Props = {
  title: string;
  description?: string;
  children: ReactNode;
};

export const SectionCard = ({ title, description, children }: Props) => (
  <Card component="section" withBorder radius="lg" padding="lg">
    <Stack gap="md">
      <Stack gap={2}>
        <Title order={3} size="h5">
          {title}
        </Title>
        {description && (
          <Text size="sm" c="dimmed">
            {description}
          </Text>
        )}
      </Stack>
      {children}
    </Stack>
  </Card>
);
