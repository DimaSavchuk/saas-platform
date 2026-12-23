import { useState } from 'react';
import { Button, Center, Flex, Heading, Spinner, Text } from '@chakra-ui/react';
import { Link, Navigate } from 'react-router';
import Card from '@/components/Card';
import CreateOrganizationModal from '@/components/CreateOrganizationModal';
import { orgPath, ROUTER } from '@/constants/routes';
import { useAuth, usePageTitle } from '@/hooks';

const Home = () => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  usePageTitle();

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
      <Flex direction="column" align="center" gap={4}>
        <Text>У вас ще немає організацій.</Text>
        <Button onClick={() => setIsCreateOpen(true)}>
          Створити організацію
        </Button>
      </Flex>
      <CreateOrganizationModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
    </Card>
  );
};

export default Home;
