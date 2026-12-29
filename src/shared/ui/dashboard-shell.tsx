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
  Title,
  Tooltip,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useDisclosure, useLocalStorage, useMediaQuery } from '@mantine/hooks';
import {
  IconActivityHeartbeat,
  IconChevronDown,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconLogout,
  IconMoonStars,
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

const NAVBAR_WIDTH = 260;
// Navbar and link padding on both sides of an 18px icon, plus the border: at this width the
// icons stay exactly where they are in the full menu.
const NAVBAR_COLLAPSED_WIDTH = 75;

export const DashboardShell = ({ title, subtitle, children }: Props) => {
  const [opened, { toggle }] = useDisclosure();
  // Every screen mounts its own shell, so the choice lives in storage and is read right away:
  // otherwise the menu would open and fold again on each navigation.
  const [isNavbarCollapsed, setNavbarCollapsed] = useLocalStorage({
    key: 'navbar-collapsed',
    defaultValue: false,
    getInitialValueInEffect: false,
  });
  const { breakpoints } = useMantineTheme();
  const isDesktop = useMediaQuery(`(min-width: ${breakpoints.sm})`, true, {
    getInitialValueInEffect: false,
  });
  // On a phone the menu is a full-width overlay behind the burger and always has its labels.
  const collapsed = isNavbarCollapsed && isDesktop;
  const collapseLabel = collapsed ? 'Развернуть меню' : 'Свернуть меню';
  const CollapseIcon = collapsed ? IconLayoutSidebarLeftExpand : IconLayoutSidebarLeftCollapse;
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
        width: collapsed ? NAVBAR_COLLAPSED_WIDTH : NAVBAR_WIDTH,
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
        <AppShell.Section grow component={ScrollArea} scrollbars="y">
          <Stack gap={4}>
            {dashboardPages.filter((item) => canAccess(user, item.id)).map((item) => (
              <Tooltip key={item.id} label={item.label} position="right" disabled={!collapsed}>
                <NavLink
                  active={item.to === pathname}
                  onClick={() => {
                    navigate(item.to);
                    if (opened) toggle();
                  }}
                  label={item.label}
                  leftSection={<item.icon size={18} stroke={1.6} />}
                  color="violet"
                  variant="filled"
                  noWrap
                  style={{ borderRadius: 8, overflow: 'hidden' }}
                />
              </Tooltip>
            ))}
          </Stack>
        </AppShell.Section>
        <AppShell.Section visibleFrom="sm" pt="xs">
          <Tooltip label={collapseLabel} position="right" disabled={!collapsed}>
            <NavLink
              component="button"
              type="button"
              aria-expanded={!collapsed}
              onClick={() => setNavbarCollapsed(!isNavbarCollapsed)}
              label={collapseLabel}
              leftSection={<CollapseIcon size={18} stroke={1.6} />}
              noWrap
              c="dimmed"
              style={{ borderRadius: 8, overflow: 'hidden' }}
            />
          </Tooltip>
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
