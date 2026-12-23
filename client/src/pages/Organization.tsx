import { Heading, Text } from '@chakra-ui/react';
import Card from '@/components/Card';

const Organization = () => (
  <Card>
    <Heading as="h2" size="lg" mb={2}>
      Огляд
    </Heading>
    <Text color="ui.secondary">Тут з'являться проєкти та задачі.</Text>
  </Card>
);

export default Organization;
