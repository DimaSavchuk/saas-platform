import type { ComponentProps } from 'react';
import { ROLE_LABELS } from '@/constants/roles';
import { getOptions } from '@/helpers/options';
import type { Role } from '@/types/api';
import Select from './Select';

interface Props extends Omit<ComponentProps<typeof Select>, 'options'> {
  roles: Role[];
}

const RoleSelect = ({ roles, ...props }: Props) => (
  <Select options={getOptions(roles, ROLE_LABELS)} width="44" {...props} />
);

export default RoleSelect;
