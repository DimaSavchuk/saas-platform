import type { ReactNode } from 'react';
import { Box } from '@chakra-ui/react';

interface Props {
  maxW?: string;
  children: ReactNode;
}

const Card = ({ maxW = 'full', children }: Props) => (
  <Box
    w="full"
    maxW={maxW}
    mx="auto"
    p={{ base: 6, md: 8 }}
    bg="ui.surface"
    borderWidth="1px"
    borderColor="ui.separator"
    borderRadius="card"
    boxShadow="card"
  >
    {children}
  </Box>
);

export default Card;
