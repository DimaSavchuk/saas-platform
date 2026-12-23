import { Badge, Button, Table, Text } from '@chakra-ui/react';
import { canManage, getAssignableRoles, ROLE_LABELS } from '@/constants/roles';
import type { Member, Role } from '@/types/api';
import RoleSelect from './RoleSelect';

interface Props {
  member: Member;
  myRole: Role;
  isMe: boolean;
  isDisabled: boolean;
  onRoleChange: (role: Role) => void;
  onRemove: () => void;
}

const MemberRow = ({
  member,
  myRole,
  isMe,
  isDisabled,
  onRoleChange,
  onRemove,
}: Props) => {
  const isManageable = !isMe && canManage(myRole, member.role);

  return (
    <Table.Row bg="transparent">
      <Table.Cell>
        <Text fontWeight="medium">
          {member.name} {isMe && <Badge>Ви</Badge>}
        </Text>
        <Text fontSize="xs" color="ui.secondary">
          {member.email}
        </Text>
      </Table.Cell>
      <Table.Cell>
        {isManageable ? (
          <RoleSelect
            roles={getAssignableRoles(myRole)}
            size="sm"
            isDisabled={isDisabled}
            aria-label={`Роль: ${member.name}`}
            value={member.role}
            onChange={event => onRoleChange(event.target.value as Role)}
          />
        ) : (
          ROLE_LABELS[member.role]
        )}
      </Table.Cell>
      <Table.Cell color="ui.secondary">
        {new Date(member.joinedAt).toLocaleDateString('uk-UA')}
      </Table.Cell>
      <Table.Cell textAlign="end">
        {isManageable && (
          <Button
            size="xs"
            variant="ghost"
            colorPalette="red"
            aria-label={`Видалити: ${member.name}`}
            onClick={onRemove}
          >
            Видалити
          </Button>
        )}
      </Table.Cell>
    </Table.Row>
  );
};

export default MemberRow;
