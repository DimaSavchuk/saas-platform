import { useEffect, useRef } from 'react';
import { Center, Spinner } from '@chakra-ui/react';
import { Route, Routes } from 'react-router';
import { ROUTER } from '@/constants/routes';
import { useAuth } from '@/hooks';
import { useRefreshMutation } from '@/redux/api/authApi';
import { PrivateRoute } from '@/Routers/PrivateRoute';
import { RestrictedRoute } from '@/Routers/RestrictedRoute';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import NotFound from '@/pages/NotFound';
import Organization from '@/pages/Organization';
import Register from '@/pages/Register';
import Layout from './Layout';

const App = () => {
  const [refresh] = useRefreshMutation();
  const { isRefreshing } = useAuth();
  const isRefreshStarted = useRef(false);

  useEffect(() => {
    if (isRefreshStarted.current) {
      return;
    }
    isRefreshStarted.current = true;
    refresh();
  }, [refresh]);

  if (isRefreshing) {
    return (
      <Center h="100vh">
        <Spinner size="xl" />
      </Center>
    );
  }

  return (
    <Routes>
      <Route path={ROUTER.HOME} element={<Layout />}>
        <Route index element={<Home />} />
        <Route
          path={ROUTER.LOGIN}
          element={<RestrictedRoute component={<Login />} />}
        />
        <Route
          path={ROUTER.REGISTER}
          element={<RestrictedRoute component={<Register />} />}
        />
        <Route
          path={ROUTER.ORG}
          element={<PrivateRoute component={<Organization />} />}
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default App;
