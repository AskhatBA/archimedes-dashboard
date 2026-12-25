import type { ReactNode } from 'react';
import {
  ActionIcon,
  AppShell,
  Avatar,
  Box,
  Burger,
  Group,
  Menu,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Title,
  Tooltip,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconActivityHeartbeat,
  IconBell,
  IconChevronDown,
  IconLogout,
  IconMoonStars,
  IconSearch,
  IconSettings,
  IconSun,
} from '@tabler/icons-react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { canAccess, dashboardPages, useAuthStore } from '@/shared/lib';
import type { AdminUser } from '@/shared/lib';

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export const DashboardShell = ({ title, subtitle, children }: Props) => {
  const [opened, { toggle }] = useDisclosure();
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const logout = useAuthStore((s) => s.logout);
  const user = useOutletContext<AdminUser>();
  const isAdmin = user.role === 'ADMIN';
  const roleLabel = {
    ADMIN: 'Суперадмин',
    STAFF: 'Сотрудник',
    ACCOUNTANT: 'Бухгалтер',
    SUPPORT_MANAGER: 'Менеджер поддержки',
  }[user.role];
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const email = user.email ?? '';
  const initials = (email.slice(0, 2) || 'AD').toUpperCase();

  const handleLogout = () => {
    logout();
    // Without this the next admin to sign in on this machine would briefly see
    // the previous session's cached data.
    queryClient.clear();
    navigate('/sign-in', { replace: true });
  };

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        width: 260,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="lg" justify="space-between">
          <Group gap="md">
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
            />
            <Group gap={10}>
              <Box
                style={{
                  background:
                    'linear-gradient(135deg, var(--mantine-color-violet-6), var(--mantine-color-cyan-5))',
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  display: 'grid',
                  placeItems: 'center',
                  color: 'white',
                }}
              >
                <IconActivityHeartbeat size={20} />
              </Box>
              <Stack gap={0}>
                <Text fw={700} size="md" lh={1}>
                  Archimedes
                </Text>
              </Stack>
            </Group>
          </Group>
          <Group gap="sm">
            {isAdmin && (
              <TextInput
                placeholder="Поиск пациентов, врачей…"
                leftSection={<IconSearch size={16} />}
                w={280}
                visibleFrom="md"
                radius="md"
              />
            )}
            <Tooltip label="Сменить тему">
              <ActionIcon
                variant="default"
                size="lg"
                radius="md"
                onClick={() => toggleColorScheme()}
                aria-label="Сменить тему"
              >
                {colorScheme === 'dark' ? (
                  <IconSun size={18} />
                ) : (
                  <IconMoonStars size={18} />
                )}
              </ActionIcon>
            </Tooltip>
            {isAdmin && (
              <Tooltip label="Уведомления">
                <ActionIcon
                  variant="default"
                  size="lg"
                  radius="md"
                  aria-label="Уведомления"
                >
                  <IconBell size={18} />
                </ActionIcon>
              </Tooltip>
            )}
            <Menu shadow="md" width={200} position="bottom-end">
              <Menu.Target>
                <Group gap={8} style={{ cursor: 'pointer' }}>
                  <Avatar color="violet" radius="xl" size={34}>
                    {initials}
                  </Avatar>
                  <Stack gap={0} visibleFrom="sm">
                    <Text size="sm" fw={600} lh={1}>
                      {roleLabel}
                    </Text>
                    <Text size="xs" c="dimmed" maw={220} truncate="end" title={email}>
                      {email}
                    </Text>
                  </Stack>
                  <IconChevronDown size={14} />
                </Group>
              </Menu.Target>
              <Menu.Dropdown>
                {isAdmin && (
                  <>
                    <Menu.Item leftSection={<IconSettings size={14} />}>
                      Настройки
                    </Menu.Item>
                    <Menu.Divider />
                  </>
                )}
                <Menu.Item
                  color="red"
                  leftSection={<IconLogout size={14} />}
                  onClick={handleLogout}
                >
                  Выйти
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <AppShell.Section grow component={ScrollArea}>
          <Stack gap={4}>
            {dashboardPages.filter((item) => canAccess(user, item.id)).map((item) => (
              <NavLink
                key={item.id}
                active={item.to === pathname}
                onClick={() => {
                  navigate(item.to);
                  if (opened) toggle();
                }}
                label={item.label}
                leftSection={<item.icon size={18} stroke={1.6} />}
                color="violet"
                variant="filled"
                style={{ borderRadius: 8 }}
              />
            ))}
          </Stack>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        <Stack gap="lg">
          <Stack gap={4}>
            <Title order={2} fw={700}>
              {title}
            </Title>
            {subtitle && (
              <Text c="dimmed" size="sm">
                {subtitle}
              </Text>
            )}
          </Stack>
          {children}
        </Stack>
      </AppShell.Main>
    </AppShell>
  );
};
