import type { ReactNode } from 'react';
import {
  ActionIcon,
  AppShell,
  Avatar,
  Badge,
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
  IconCalendarStats,
  IconCash,
  IconClipboardHeart,
  IconChevronDown,
  IconCreditCard,
  IconLayoutDashboard,
  IconHeadset,
  IconLogout,
  IconListSearch,
  IconMoonStars,
  IconSearch,
  IconSettings,
  IconShieldLock,
  IconShoppingCart,
  IconSun,
  IconUserHeart,
  IconWallet,
} from '@tabler/icons-react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { useAuthStore } from '@/shared/lib';
import type { AdminUser } from '@/shared/lib';

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

type NavItem = {
  label: string;
  icon: typeof IconLayoutDashboard;
  /** Items without a `to` are not built yet — they render disabled rather than 404. */
  to?: string;
  badge?: string;
  also?: 'ACCOUNTANT' | 'SUPPORT_MANAGER';
};

const navItems: NavItem[] = [
  { label: 'Обзор', icon: IconLayoutDashboard, to: '/' },
  { label: 'Поддержка', icon: IconHeadset, to: '/support', also: 'SUPPORT_MANAGER' },
  { label: 'Пациенты', icon: IconUserHeart, to: '/patients' },
  { label: 'Приёмы', icon: IconCalendarStats, to: '/appointments' },
  { label: 'Чек-апы', icon: IconClipboardHeart, to: '/checkups' },
  { label: 'Платные программы', icon: IconShoppingCart, to: '/program-orders' },
  { label: 'Медсчёт', icon: IconWallet, to: '/med-account' },
  {
    label: 'История оплат',
    icon: IconCreditCard,
    to: '/payments',
    also: 'ACCOUNTANT',
  },
  { label: 'Возмещения', icon: IconCash, to: '/refunds' },
  { label: 'Попытки входа', icon: IconShieldLock, to: '/auth-attempts' },
  { label: 'Логи', icon: IconListSearch, to: '/logs' },
  { label: 'Мониторинг', icon: IconActivityHeartbeat, to: '/monitoring' },
];

export const DashboardShell = ({ title, subtitle, children }: Props) => {
  const [opened, { toggle }] = useDisclosure();
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const logout = useAuthStore((s) => s.logout);
  const user = useOutletContext<AdminUser>();
  const isAdmin = user.role === 'ADMIN';
  const roleLabel = {
    ADMIN: 'Админ',
    ACCOUNTANT: 'Бухгалтер',
    SUPPORT_MANAGER: 'Менеджер поддержки',
  }[user.role];
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const email = user.email ?? '';
  // Two letters from the local part of the email, e.g. admin@… -> AD.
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
                    <Text size="xs" c="dimmed">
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
            {navItems.filter((item) => isAdmin || item.also === user.role).map((item) => (
              <NavLink
                key={item.label}
                active={item.to === pathname}
                disabled={!item.to}
                onClick={() => {
                  if (item.to) {
                    navigate(item.to);
                    // On mobile the navbar is an overlay — leaving it open would cover
                    // the page the admin just navigated to.
                    if (opened) {
                      toggle();
                    }
                  }
                }}
                label={item.label}
                leftSection={<item.icon size={18} stroke={1.6} />}
                rightSection={
                  item.badge ? (
                    <Badge size="sm" variant="light" color="violet">
                      {item.badge}
                    </Badge>
                  ) : null
                }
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
