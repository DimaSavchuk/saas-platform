import { Heading, Text } from '@chakra-ui/react';
import { useParams } from 'react-router';
import Card from '@/components/Card';
import { useAuth } from '@/hooks';

const Organization = () => {
  const { slug } = useParams();
  const { organizations } = useAuth();
  const organization = organizations.find(org => org.slug === slug);

  if (!organization) {
    return (
      <Card>
        <Heading as="h1">Організацію не знайдено</Heading>
      </Card>
    );
  }

  return (
    <Card>
      <Heading as="h1" mb={2}>
        {organization.name}
      </Heading>
      <Text color="ui.secondary">Ваша роль: {organization.role}</Text>
    </Card>
  );
};

export default Organization;
