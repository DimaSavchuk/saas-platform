import { Suspense } from 'react';
import { Container } from '@chakra-ui/react';
import { Outlet } from 'react-router';
import AppBar from './AppBar';
import PageSpinner from './PageSpinner';

const Layout = () => (
  <>
    <AppBar />
    <Container as="main" maxW="container.lg" py={{ base: 6, md: 12 }}>
      <Suspense fallback={<PageSpinner />}>
        <Outlet />
      </Suspense>
    </Container>
  </>
);

export default Layout;
