import { Heading } from '@chakra-ui/react';
import Card from '@/components/Card';
import { usePageTitle } from '@/hooks';

const NotFound = () => {
  usePageTitle('Сторінку не знайдено');

  return (
    <Card maxW="md">
      <Heading as="h1" textAlign="center">
        Сторінку не знайдено
      </Heading>
    </Card>
  );
};

export default NotFound;
