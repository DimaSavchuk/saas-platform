import { Button, Flex, Heading, Spinner, Stack, Text } from '@chakra-ui/react';
import { canManage, ROLE_LABELS } from '@/constants/roles';
import { getErrorMessage } from '@/helpers/apiError';
import {
  useGetInvitationsQuery,
  useRevokeInvitationMutation,
} from '@/redux/api/invitationApi';
import type { OrganizationSummary } from '@/types/api';
import Card from './Card';
import ErrorAlert from './ErrorAlert';
import InviteForm from './InviteForm';

interface Props {
  organization: OrganizationSummary;
}

const InvitationsCard = ({ organization }: Props) => {
  const { slug, role: myRole } = organization;
  const {
    data: invitations,
    isLoading,
    error,
  } = useGetInvitationsQuery(slug, { refetchOnMountOrArgChange: true });
  const [revoke, { isLoading: isRevoking, error: revokeError, originalArgs }] =
    useRevokeInvitationMutation();

  return (
    <Card>
      <Stack gap={5}>
        <Heading as="h2" size="lg">
          Запросити в організацію
        </Heading>
        <InviteForm
          slug={slug}
          myRole={myRole}
          activeInvitations={invitations ?? []}
        />
        <ErrorAlert message={error ? getErrorMessage(error) : null} />
        <ErrorAlert
          message={
            revokeError
              ? getErrorMessage(revokeError, {
                  403: 'У вас немає прав відкликати це запрошення',
                  404: 'Це запрошення вже не активне',
                })
              : null
          }
        />
        {isLoading && <Spinner />}
        {invitations && invitations.length > 0 && (
          <Stack gap={0}>
            <Heading as="h3" size="sm" mb={1}>
              Очікують відповіді ({invitations.length})
            </Heading>
            {invitations.map(({ id, email, role, expiresAt }) => (
              <Flex
                key={id}
                align="center"
                justify="space-between"
                gap={4}
                py={2}
                borderBottomWidth="1px"
                borderColor="ui.separator"
                fontSize="sm"
              >
                <Stack gap={0} minW={0}>
                  <Text truncate fontWeight="medium">
                    {email}
                  </Text>
                  <Text fontSize="xs" color="ui.secondary">
                    {ROLE_LABELS[role]}, діє до{' '}
                    {new Date(expiresAt).toLocaleDateString('uk-UA')}
                  </Text>
                </Stack>
                {canManage(myRole, role) && (
                  <Button
                    size="xs"
                    variant="ghost"
                    colorPalette="red"
                    aria-label={`Відкликати: ${email}`}
                    loading={isRevoking && originalArgs?.invitationId === id}
                    onClick={() => revoke({ slug, invitationId: id })}
                  >
                    Відкликати
                  </Button>
                )}
              </Flex>
            ))}
          </Stack>
        )}
      </Stack>
    </Card>
  );
};

export default InvitationsCard;
