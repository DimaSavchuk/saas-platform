import { Suspense, useEffect } from 'react';
import { Button, Flex, Heading, Text } from '@chakra-ui/react';
import { NavLink, Outlet } from 'react-router';
import { canManageOrganization, ROLE_LABELS } from '@/constants/roles';
import {
  orgMembersPath,
  orgProjectsPath,
  orgSettingsPath,
  orgTasksPath,
} from '@/constants/routes';
import { useAuth, useOrganization } from '@/hooks';
import { useSwitchOrganizationMutation } from '@/redux/api/organizationApi';
import Card from './Card';
import PageSpinner from './PageSpinner';

const OrganizationLayout = () => {
  const { user } = useAuth();
  const organization = useOrganization();
  const [switchOrganization] = useSwitchOrganizationMutation();
  const slug = organization?.slug;
  const isActive = organization?.id === user?.lastOrganizationId;

  useEffect(() => {
    if (slug && !isActive) {
      switchOrganization(slug);
    }
  }, [slug, isActive, switchOrganization]);

  if (!organization) {
    return (
      <Card>
        <Heading as="h1">Організацію не знайдено</Heading>
      </Card>
    );
  }

  const links = [
    { to: orgProjectsPath(organization.slug), label: 'Проєкти' },
    { to: orgTasksPath(organization.slug), label: 'Задачі' },
    { to: orgMembersPath(organization.slug), label: 'Учасники' },
    ...(canManageOrganization(organization.role)
      ? [{ to: orgSettingsPath(organization.slug), label: 'Налаштування' }]
      : []),
  ];

  return (
    <>
      <Heading as="h1" size="2xl" truncate>
        {organization.name}
      </Heading>
      <Text color="ui.secondary">
        Ваша роль: {ROLE_LABELS[organization.role]}
      </Text>
      <Flex
        as="nav"
        aria-label="Розділи організації"
        display="inline-flex"
        gap={1}
        maxW="full"
        overflowX="auto"
        p={1}
        my={5}
        bg="accent.muted"
        borderRadius="control"
      >
        {links.map(({ to, label }) => (
          <Button
            key={to}
            asChild
            size="xs"
            variant="ghost"
            css={{
              '&[aria-current=page]': { bg: 'ui.surface', boxShadow: 'xs' },
            }}
          >
            <NavLink to={to}>{label}</NavLink>
          </Button>
        ))}
      </Flex>
      <Suspense fallback={<PageSpinner />}>
        <Outlet />
      </Suspense>
    </>
  );
};

export default OrganizationLayout;
