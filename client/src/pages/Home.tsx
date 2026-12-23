import { Heading, Spinner, Text } from '@chakra-ui/react';
import { Navigate } from 'react-router';
import { orgPath } from '@/constants/routes';
import { useAuth } from '@/hooks';

const Home = () => {
  const { isLoggedIn, user, organizations } = useAuth();

  if (!isLoggedIn) {
    return (
      <>
        <Heading size="2xl" mb={4}>
          Проєкти та задачі для вашої команди
        </Heading>
        <Text>Увійдіть або зареєструйте компанію, щоб почати.</Text>
      </>
    );
  }

  if (!user) {
    return <Spinner />;
  }

  const target =
    organizations.find(org => org.id === user.lastOrganizationId) ??
    organizations[0];

  return target ? (
    <Navigate to={orgPath(target.slug)} replace />
  ) : (
    <Text>У вас ще немає організацій.</Text>
  );
};

export default Home;
