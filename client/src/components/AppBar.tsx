import { Box, Button, Flex, Heading, Spacer, Text } from '@chakra-ui/react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router';
import { ROUTER } from '@/constants/routes';
import { useAuth } from '@/hooks';
import { useLogoutMutation } from '@/redux/api/authApi';
import { baseApi } from '@/redux/api/baseApi';

const AppBar = () => {
  const { isLoggedIn, user } = useAuth();
  const [logout, { isLoading }] = useLogoutMutation();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    await logout();
    dispatch(baseApi.util.resetApiState());
  };

  return (
    <Box as="header" bg="purple.600" color="white" py={4} boxShadow="md">
      <Flex maxW="container.lg" mx="auto" px={4} align="center" gap={4}>
        <Heading size="md">
          <Link to={ROUTER.HOME}>SaaS Platform</Link>
        </Heading>
        <Spacer />
        {isLoggedIn ? (
          <>
            <Text>{user?.name}</Text>
            <Button size="sm" onClick={handleLogout} loading={isLoading}>
              Вийти
            </Button>
          </>
        ) : (
          <Flex gap={4}>
            <Link to={ROUTER.LOGIN}>Увійти</Link>
            <Link to={ROUTER.REGISTER}>Реєстрація</Link>
          </Flex>
        )}
      </Flex>
    </Box>
  );
};

export default AppBar;
