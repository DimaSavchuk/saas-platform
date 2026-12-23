import { Field, Input, type InputProps } from '@chakra-ui/react';

interface Props extends InputProps {
  label: string;
  error?: string | undefined;
  hint?: string;
}

const FormField = ({ label, error, hint, ...inputProps }: Props) => (
  <Field.Root invalid={Boolean(error)}>
    <Field.Label>{label}</Field.Label>
    <Input {...inputProps} />
    {hint && !error && <Field.HelperText>{hint}</Field.HelperText>}
    <Field.ErrorText>{error}</Field.ErrorText>
  </Field.Root>
);

export default FormField;
