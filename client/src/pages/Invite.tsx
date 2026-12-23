import {
  Button,
  Center,
  Heading,
  Spinner,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Link, useNavigate, useParams } from 'react-router';
import Card from '@/components/Card';
import ErrorAlert from '@/components/ErrorAlert';
import { ROLE_LABELS } from '@/constants/roles';
import { invitePath, orgPath, ROUTER } from '@/constants/routes';
import { getErrorMessage, getErrorStatus } from '@/helpers/apiError';
import { useAuth, useLogout, usePageTitle } from '@/hooks';
import {
  useAcceptInvitationMutation,
  useGetInvitationPreviewQuery,
} from '@/redux/api/invitationApi';
import type { AuthLocationState } from '@/types/router';

const Invite = () => {
  const { token = '' } = useParams();
  usePageTitle('Запрошення');

  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuth();
  const { logout, isLoading: isLoggingOut } = useLogout();
  const { data: invitation, error } = useGetInvitationPreviewQuery(token);
  const [accept, { isLoading: isAccepting, error: acceptError }] =
    useAcceptInvitationMutation();

  if (error) {
    const isInvalid = getErrorStatus(error) === 404;

    return (
      <Card maxW="md">
        <Stack gap={4} align="center" textAlign="center">
          <Heading as="h1">
            {isInvalid
              ? 'Запрошення недійсне'
              : 'Не вдалося відкрити запрошення'}
          </Heading>
          <Text color="ui.secondary">
            {isInvalid
              ? 'Його вже прийняли, відкликали або минув термін дії. Попросіть нове посилання.'
              : getErrorMessage(error)}
          </Text>
          <Button asChild variant="outline">
            <Link to={ROUTER.HOME}>На головну</Link>
          </Button>
        </Stack>
      </Card>
    );
  }

  if (!invitation) {
    return (
      <Center py={12}>
        <Spinner />
      </Center>
    );
  }

  const authState: AuthLocationState = {
    from: invitePath(token),
    email: invitation.email,
  };

  const handleAccept = async () => {
    const { data } = await accept(token);

    if (data) {
      navigate(orgPath(data.organization.slug), { replace: true });
    }
  };

  const renderActions = () => {
    if (!isLoggedIn) {
      return (
        <>
          <Text fontSize="sm" color="ui.secondary">
            Увійдіть або зареєструйтеся як {invitation.email}, щоб прийняти
            запрошення.
          </Text>
          <Button asChild>
            <Link to={ROUTER.LOGIN} state={authState}>
              Увійти
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={ROUTER.REGISTER} state={authState}>
              Зареєструватися
            </Link>
          </Button>
        </>
      );
    }

    if (user && user.email !== invitation.email) {
      return (
        <>
          <Text fontSize="sm" color="ui.secondary">
            Запрошення надіслано на {invitation.email}, а ви увійшли як{' '}
            {user.email}.
          </Text>
          <Button variant="outline" onClick={logout} loading={isLoggingOut}>
            Вийти і змінити акаунт
          </Button>
        </>
      );
    }

    return (
      <Button onClick={handleAccept} loading={isAccepting}>
        Прийняти запрошення
      </Button>
    );
  };

  return (
    <Card maxW="md">
      <Stack gap={4} textAlign="center">
        <Heading as="h1" size="xl">
          Вас запрошено до «{invitation.organization.name}»
        </Heading>
        <Text>Роль: {ROLE_LABELS[invitation.role]}</Text>
        <ErrorAlert
          message={
            acceptError
              ? getErrorMessage(acceptError, {
                  403: 'Запрошення надіслано на інший email',
                  404: 'Запрошення вже недійсне',
                  409: 'Ви вже є в цій організації',
                })
              : null
          }
        />
        {renderActions()}
      </Stack>
    </Card>
  );
};

export default Invite;
