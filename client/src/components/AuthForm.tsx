import type { FormEventHandler, ReactNode } from 'react';
import { Alert, Button, Heading, Stack, Text } from '@chakra-ui/react';
import Card from './Card';

interface Props {
  title: string;
  submitLabel: string;
  isLoading: boolean;
  error?: string | undefined;
  footer: ReactNode;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}

const AuthForm = ({
  title,
  submitLabel,
  isLoading,
  error,
  footer,
  onSubmit,
  children,
}: Props) => (
  <Card maxW="md">
    <Heading as="h1" size="2xl" textAlign="center" mb={6}>
      {title}
    </Heading>
    <form onSubmit={onSubmit} noValidate>
      <Stack gap={4}>
        {error && (
          <Alert.Root status="error" role="alert" borderRadius="control">
            <Alert.Indicator />
            <Alert.Title>{error}</Alert.Title>
          </Alert.Root>
        )}
        {children}
        <Button type="submit" loading={isLoading}>
          {submitLabel}
        </Button>
      </Stack>
    </form>
    <Text mt={5} textAlign="center" fontSize="sm" color="ui.secondary">
      {footer}
    </Text>
  </Card>
);

export default AuthForm;
