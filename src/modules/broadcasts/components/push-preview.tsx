import { Box, Group, Paper, Stack, Text } from '@mantine/core';
import { IconActivityHeartbeat } from '@tabler/icons-react';
import type { BroadcastText } from '../types';

/** Roughly how the push looks on a locked phone. */
export const PushPreview = ({ title, message }: BroadcastText) => (
  <Paper withBorder radius="lg" p="md" shadow="xs">
    <Group gap="sm" align="flex-start" wrap="nowrap">
      <Box
        w={36}
        h={36}
        c="white"
        bg="violet"
        style={{ borderRadius: 9, display: 'grid', placeItems: 'center', flexShrink: 0 }}
      >
        <IconActivityHeartbeat size={20} />
      </Box>
      <Stack gap={2} miw={0} flex={1}>
        <Group justify="space-between" wrap="nowrap" gap="xs">
          <Text size="sm" fw={600} lineClamp={1} c={title ? undefined : 'dimmed'}>
            {title || 'Заголовок'}
          </Text>
          <Text size="xs" c="dimmed" style={{ flexShrink: 0 }}>
            сейчас
          </Text>
        </Group>
        <Text
          size="sm"
          lineClamp={4}
          c={message ? undefined : 'dimmed'}
          style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-line' }}
        >
          {message || 'Текст уведомления'}
        </Text>
      </Stack>
    </Group>
  </Paper>
);
