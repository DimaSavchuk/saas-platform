import { Box, Button, Flex, Spacer, Text } from '@chakra-ui/react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router';
import { ROUTER } from '@/constants/routes';
import { useAuth } from '@/hooks';
import { useLogoutMutation } from '@/redux/api/authApi';
import { baseApi } from '@/redux/api/baseApi';
import AppIcon from './AppIcon';
import OrganizationSwitcher from './OrganizationSwitcher';

const AppBar = () => {
  const { isLoggedIn, user } = useAuth();
  const [logout, { isLoading }] = useLogoutMutation();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    await logout();
    dispatch(baseApi.util.resetApiState());
  };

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
              onClick={handleLogout}
              loading={isLoading}
            >
              Вийти
            </Button>
          </>
        ) : (
          <>
            <Button asChild size="xs" variant="ghost">
              <Link to={ROUTER.LOGIN}>Увійти</Link>
            </Button>
            <Button asChild size="xs" variant="ghost">
              <Link to={ROUTER.REGISTER}>Реєстрація</Link>
            </Button>
          </>
        )}
      </Flex>
    </Box>
  );
};

export default AppBar;
