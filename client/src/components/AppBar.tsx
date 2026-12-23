import { Box, Button, Flex, Spacer, Text } from '@chakra-ui/react';
import { Link, useMatch } from 'react-router';
import { ROUTER } from '@/constants/routes';
import { useAuth, useAuthState, useLogout } from '@/hooks';
import type { AuthLocationState } from '@/types/router';
import AppIcon from './AppIcon';
import OrganizationSwitcher from './OrganizationSwitcher';

const AppBar = () => {
  const { isLoggedIn, user } = useAuth();
  const { logout, isLoading } = useLogout();
  const currentAuthState = useAuthState();
  const inviteMatch = useMatch(ROUTER.INVITE);
  const authState: AuthLocationState | null = inviteMatch
    ? { from: inviteMatch.pathname }
    : currentAuthState;

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      zIndex="sticky"
      bg="ui.header"
      backdropFilter="blur(20px) saturate(180%)"
      borderBottomWidth="1px"
      borderColor="ui.separator"
      fontSize="sm"
    >
      <Flex h={11} px={{ base: 4, md: 6 }} align="center" gap={2}>
        <Link to={ROUTER.HOME}>
          <Flex align="center" gap={2} fontWeight="bold">
            <AppIcon />
            <Box
              as="span"
              display={{ base: isLoggedIn ? 'none' : 'inline', md: 'inline' }}
            >
              SaaS Platform
            </Box>
          </Flex>
        </Link>
        {isLoggedIn && <OrganizationSwitcher />}
        <Spacer />
        {isLoggedIn ? (
          <>
            <Text truncate>{user?.name}</Text>
            <Button
              size="xs"
              variant="ghost"
              onClick={logout}
              loading={isLoading}
            >
              Вийти
            </Button>
          </>
        ) : (
          <>
            <Button asChild size="xs" variant="ghost">
              <Link to={ROUTER.LOGIN} state={authState}>
                Увійти
              </Link>
            </Button>
            <Button asChild size="xs" variant="ghost">
              <Link to={ROUTER.REGISTER} state={authState}>
                Реєстрація
              </Link>
            </Button>
          </>
        )}
      </Flex>
    </Box>
  );
};

export default AppBar;
