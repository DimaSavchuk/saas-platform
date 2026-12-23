import {
  NativeSelect,
  type NativeSelectFieldProps,
  type NativeSelectRootProps,
} from '@chakra-ui/react';
import { ROLE_LABELS } from '@/constants/roles';
import type { Role } from '@/types/api';

interface Props extends NativeSelectFieldProps {
  roles: Role[];
  size?: NativeSelectRootProps['size'];
  isDisabled?: boolean;
}

const RoleSelect = ({
  roles,
  size = 'md',
  isDisabled = false,
  ...fieldProps
}: Props) => (
  <NativeSelect.Root size={size} w="44" disabled={isDisabled}>
    <NativeSelect.Field borderRadius="control" bg="ui.surface" {...fieldProps}>
      {roles.map(role => (
        <option key={role} value={role}>
          {ROLE_LABELS[role]}
        </option>
      ))}
    </NativeSelect.Field>
    <NativeSelect.Indicator />
  </NativeSelect.Root>
);

export default RoleSelect;
