import { Alert } from '@chakra-ui/react';

interface Props {
  message?: string | null | undefined;
}

const ErrorAlert = ({ message }: Props) =>
  message ? (
    <Alert.Root status="error" role="alert" borderRadius="control">
      <Alert.Indicator />
      <Alert.Title>{message}</Alert.Title>
    </Alert.Root>
  ) : null;

export default ErrorAlert;
