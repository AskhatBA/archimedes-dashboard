import { Badge, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconCheck, IconChevronRight } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { ATTENTION, formatCount, pathOf } from '../constants';
import styles from '../dashboard.module.css';
import type { AttentionItem } from '../types';
import { SectionCard } from './section-card';

const Queue = ({ item: { key, count, oldestAt } }: { item: AttentionItem }) => {
  const { label, hint, icon: Icon, failed, page } = ATTENTION[key];
  const path = pathOf(page);
  const color = failed ? 'red' : 'orange';

  const content = (
    <Group wrap="nowrap" gap="sm">
      <ThemeIcon variant="light" color={color} size={34} radius="md">
        <Icon size={18} stroke={1.6} />
      </ThemeIcon>
      <Stack gap={0} flex={1} miw={0}>
        <Text size="sm" fw={600}>
          {label}
        </Text>
        <Text size="xs" c="dimmed">
          {hint}
        </Text>
        {oldestAt && (
          <Text size="xs" c="dimmed">
            Самое раннее: {dayjs(oldestAt).fromNow()}
          </Text>
        )}
      </Stack>
      <Badge variant="light" color={color} size="lg" radius="sm">
        {formatCount(count)}
      </Badge>
      {/* Kept in place without a page, so the counts stay in one column. */}
      <IconChevronRight size={16} opacity={path ? 0.5 : 0} aria-hidden />
    </Group>
  );

  return path ? (
    <Link to={path} className={styles.queue}>
      {content}
    </Link>
  ) : (
    <div className={styles.queue}>{content}</div>
  );
};

/** Queues waiting for a person as of now — the period does not narrow them. */
export const AttentionCard = ({ items }: { items: AttentionItem[] }) => {
  const waiting = items
    .filter(({ count }) => count > 0)
    .sort((a, b) => Number(ATTENTION[b.key].failed) - Number(ATTENTION[a.key].failed));

  return (
    <SectionCard title="Требует внимания">
      {waiting.length > 0 ? (
        <Stack gap={4}>
          {waiting.map((item) => (
            <Queue key={item.key} item={item} />
          ))}
        </Stack>
      ) : (
        <Group wrap="nowrap" gap="sm">
          <ThemeIcon variant="light" color="teal" size={34} radius="md">
            <IconCheck size={18} />
          </ThemeIcon>
          <Text size="sm" c="dimmed">
            Всё разобрано, новых задач нет
          </Text>
        </Group>
      )}
    </SectionCard>
  );
};
