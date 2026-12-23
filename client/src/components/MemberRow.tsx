import { Badge, Button, NativeSelect, Table, Text } from '@chakra-ui/react';
import { canManage, getAssignableRoles, ROLE_LABELS } from '@/constants/roles';
import type { Member, Role } from '@/types/api';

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
          <NativeSelect.Root size="sm" w="40" disabled={isDisabled}>
            <NativeSelect.Field
              aria-label={`Роль: ${member.name}`}
              borderRadius="control"
              value={member.role}
              onChange={event => onRoleChange(event.target.value as Role)}
            >
              {getAssignableRoles(myRole).map(role => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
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
