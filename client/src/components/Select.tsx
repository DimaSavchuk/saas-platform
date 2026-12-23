import {
  NativeSelect,
  type NativeSelectFieldProps,
  type NativeSelectRootProps,
} from '@chakra-ui/react';
import type { Option } from '@/helpers/options';

interface Props extends NativeSelectFieldProps {
  options: Option[];
  size?: NativeSelectRootProps['size'];
  width?: NativeSelectRootProps['width'];
  isDisabled?: boolean;
}

const Select = ({
  options,
  size = 'md',
  width = 'full',
  isDisabled = false,
  ...fieldProps
}: Props) => (
  <NativeSelect.Root size={size} w={width} disabled={isDisabled}>
    <NativeSelect.Field borderRadius="control" bg="ui.surface" {...fieldProps}>
      {options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </NativeSelect.Field>
    <NativeSelect.Indicator />
  </NativeSelect.Root>
);

export default Select;
