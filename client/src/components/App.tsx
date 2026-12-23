import { lazy, useEffect, useRef } from 'react';
import { Center, Spinner } from '@chakra-ui/react';
import { Navigate, Route, Routes } from 'react-router';
import { ROUTER } from '@/constants/routes';
import { useAuth } from '@/hooks';
import { useRefreshMutation } from '@/redux/api/authApi';
import { PrivateRoute } from '@/Routers/PrivateRoute';
import { RestrictedRoute } from '@/Routers/RestrictedRoute';
import Layout from './Layout';
import OrganizationLayout from './OrganizationLayout';

const Home = lazy(() => import('@/pages/Home'));
const Invite = lazy(() => import('@/pages/Invite'));
const Login = lazy(() => import('@/pages/Login'));
const Members = lazy(() => import('@/pages/Members'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const Project = lazy(() => import('@/pages/Project'));
const Projects = lazy(() => import('@/pages/Projects'));
const Register = lazy(() => import('@/pages/Register'));
const Settings = lazy(() => import('@/pages/Settings'));
const Tasks = lazy(() => import('@/pages/Tasks'));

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
          element={<PrivateRoute component={<OrganizationLayout />} />}
        >
          <Route
            index
            element={<Navigate to={ROUTER.ORG_PROJECTS} replace />}
          />
          <Route path={ROUTER.ORG_PROJECTS} element={<Projects />} />
          <Route path={ROUTER.ORG_PROJECT} element={<Project />} />
          <Route path={ROUTER.ORG_TASKS} element={<Tasks />} />
          <Route path={ROUTER.ORG_MEMBERS} element={<Members />} />
          <Route path={ROUTER.ORG_SETTINGS} element={<Settings />} />
        </Route>
        <Route path={ROUTER.INVITE} element={<Invite />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default App;
