import type { ComponentProps } from 'react';
import { Field } from '@chakra-ui/react';
import Select from './Select';

interface Props extends ComponentProps<typeof Select> {
  label: string;
  error?: string | undefined;
}

const SelectField = ({ label, error, ...props }: Props) => (
  <Field.Root invalid={Boolean(error)}>
    <Field.Label>{label}</Field.Label>
    <Select {...props} />
    <Field.ErrorText>{error}</Field.ErrorText>
  </Field.Root>
);

export default SelectField;
