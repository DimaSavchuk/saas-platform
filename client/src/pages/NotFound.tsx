import { Heading } from '@chakra-ui/react';
import Card from '@/components/Card';

const NotFound = () => (
  <Card maxW="md">
    <Heading as="h1" textAlign="center">
      Сторінку не знайдено
    </Heading>
  </Card>
);

export default NotFound;
