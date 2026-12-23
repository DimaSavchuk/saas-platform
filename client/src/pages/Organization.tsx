import { Heading, Text } from '@chakra-ui/react';
import { useParams } from 'react-router';
import { useAuth } from '@/hooks';

const Organization = () => {
  const { slug } = useParams();
  const { organizations } = useAuth();
  const organization = organizations.find(org => org.slug === slug);

  if (!organization) {
    return <Heading>Організацію не знайдено</Heading>;
  }

  return (
    <>
      <Heading mb={2}>{organization.name}</Heading>
      <Text>Ваша роль: {organization.role}</Text>
    </>
  );
};

export default Organization;
