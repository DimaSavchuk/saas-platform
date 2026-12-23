import type { ReactNode } from 'react';
import { Box } from '@chakra-ui/react';

interface Props {
  maxW?: string;
  isInteractive?: boolean;
  children: ReactNode;
}

const Card = ({ maxW = 'full', isInteractive = false, children }: Props) => (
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
    {...(isInteractive && {
      h: 'full',
      transition: 'border-color 0.15s',
      _hover: { borderColor: 'accent.focusRing' },
    })}
  >
    {children}
  </Box>
);

export default Card;
