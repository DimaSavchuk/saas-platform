import { Button, Center, Flex, Heading, Spinner, Text } from '@chakra-ui/react';
import { Link, Navigate } from 'react-router';
import Card from '@/components/Card';
import { orgPath, ROUTER } from '@/constants/routes';
import { useAuth } from '@/hooks';

const Home = () => {
  const { isLoggedIn, user, organizations } = useAuth();

  if (!isLoggedIn) {
    return (
      <Card maxW="2xl">
        <Flex direction="column" align="center" textAlign="center" py={6}>
          <Heading as="h1" size="3xl" mb={3}>
            Проєкти та задачі для вашої команди
          </Heading>
          <Text color="ui.secondary" mb={6}>
            Увійдіть або зареєструйте компанію, щоб почати.
          </Text>
          <Flex gap={3} wrap="wrap" justify="center">
            <Button asChild>
              <Link to={ROUTER.REGISTER}>Створити акаунт</Link>
            </Button>
            <Button asChild variant="outline" bg="white">
              <Link to={ROUTER.LOGIN}>Увійти</Link>
            </Button>
          </Flex>
        </Flex>
      </Card>
    );
  }

  if (!user) {
    return (
      <Center py={12}>
        <Spinner />
      </Center>
    );
  }

  const target =
    organizations.find(org => org.id === user.lastOrganizationId) ??
    organizations[0];

  return target ? (
    <Navigate to={orgPath(target.slug)} replace />
  ) : (
    <Card maxW="md">
      <Text textAlign="center">У вас ще немає організацій.</Text>
    </Card>
  );
};

export default Home;
