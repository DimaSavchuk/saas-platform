import { Container } from '@chakra-ui/react';
import { Outlet } from 'react-router';
import AppBar from './AppBar';

const Layout = () => (
  <>
    <AppBar />
    <Container as="main" maxW="container.lg" py={8}>
      <Outlet />
    </Container>
  </>
);

export default Layout;
