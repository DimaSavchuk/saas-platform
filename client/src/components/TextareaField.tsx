import { Field, Textarea, type TextareaProps } from '@chakra-ui/react';

interface Props extends TextareaProps {
  label: string;
  error?: string | undefined;
}

const TextareaField = ({ label, error, ...textareaProps }: Props) => (
  <Field.Root invalid={Boolean(error)}>
    <Field.Label>{label}</Field.Label>
    <Textarea rows={4} {...textareaProps} />
    <Field.ErrorText>{error}</Field.ErrorText>
  </Field.Root>
);

export default TextareaField;
