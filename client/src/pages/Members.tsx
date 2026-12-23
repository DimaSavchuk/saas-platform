import { useState } from 'react';
import {
  Button,
  Center,
  Flex,
  Heading,
  Spinner,
  Stack,
  Table,
} from '@chakra-ui/react';
import Card from '@/components/Card';
import InvitationsCard from '@/components/InvitationsCard';
import ErrorAlert from '@/components/ErrorAlert';
import LeaveOrganizationModal from '@/components/LeaveOrganizationModal';
import MemberRow from '@/components/MemberRow';
import RemoveMemberModal from '@/components/RemoveMemberModal';
import { canInvite } from '@/constants/roles';
import { getErrorMessage } from '@/helpers/apiError';
import { useAuth, useOrganization, usePageTitle } from '@/hooks';
import {
  useGetMembersQuery,
  useUpdateMemberRoleMutation,
} from '@/redux/api/organizationApi';
import type { Member, OrganizationSummary } from '@/types/api';

const MembersList = ({
  organization,
}: {
  organization: OrganizationSummary;
}) => {
  const { slug, role: myRole } = organization;
  const { user } = useAuth();
  const {
    data: members,
    isLoading,
    error,
  } = useGetMembersQuery(slug, { refetchOnMountOrArgChange: true });
  const [updateRole, { isLoading: isUpdating, error: updateError }] =
    useUpdateMemberRoleMutation();
  const [memberToRemove, setMemberToRemove] = useState<Member | null>(null);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);

  if (isLoading) {
    return (
      <Center py={12}>
        <Spinner />
      </Center>
    );
  }

  return (
    <Card>
      <Stack gap={4}>
        <Flex align="center" justify="space-between" gap={4}>
          <Heading as="h2" size="lg">
            Учасники{members && ` (${members.length})`}
          </Heading>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsLeaveOpen(true)}
          >
            Вийти з організації
          </Button>
        </Flex>
        <ErrorAlert
          message={
            error
              ? getErrorMessage(error, {
                  404: 'У вас більше немає доступу до цієї організації',
                })
              : null
          }
        />
        <ErrorAlert
          message={
            updateError
              ? getErrorMessage(updateError, {
                  403: 'У вас немає прав змінити цю роль',
                  404: 'Учасника вже немає в організації',
                })
              : null
          }
        />
        {members && (
          <Table.ScrollArea>
            <Table.Root size="sm">
              <Table.Header>
                <Table.Row bg="transparent">
                  <Table.ColumnHeader>Учасник</Table.ColumnHeader>
                  <Table.ColumnHeader>Роль</Table.ColumnHeader>
                  <Table.ColumnHeader>Приєднався</Table.ColumnHeader>
                  <Table.ColumnHeader aria-label="Дії" />
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {members.map(member => (
                  <MemberRow
                    key={member.id}
                    member={member}
                    myRole={myRole}
                    isMe={member.userId === user?.id}
                    isDisabled={isUpdating}
                    onRoleChange={role =>
                      updateRole({ slug, memberId: member.id, role })
                    }
                    onRemove={() => setMemberToRemove(member)}
                  />
                ))}
              </Table.Body>
            </Table.Root>
          </Table.ScrollArea>
        )}
      </Stack>
      {memberToRemove && (
        <RemoveMemberModal
          slug={slug}
          member={memberToRemove}
          onClose={() => setMemberToRemove(null)}
        />
      )}
      {isLeaveOpen && (
        <LeaveOrganizationModal
          organization={organization}
          onClose={() => setIsLeaveOpen(false)}
        />
      )}
    </Card>
  );
};

const Members = () => {
  const organization = useOrganization();
  usePageTitle('Учасники', organization?.name);

  return organization ? (
    <Stack key={organization.id} gap={5}>
      <MembersList organization={organization} />
      {canInvite(organization.role) && (
        <InvitationsCard organization={organization} />
      )}
    </Stack>
  ) : null;
};

export default Members;
