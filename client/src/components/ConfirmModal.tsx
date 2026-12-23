import type { ReactNode } from 'react';
import { Button, Flex, Stack, Text } from '@chakra-ui/react';
import ErrorAlert from './ErrorAlert';
import Modal from './Modal';

interface Props {
  title: string;
  text: string;
  confirmLabel: string;
  isOpen: boolean;
  isLoading: boolean;
  isConfirmDisabled?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
  children?: ReactNode;
}

const ConfirmModal = ({
  title,
  text,
  confirmLabel,
  isOpen,
  isLoading,
  isConfirmDisabled = false,
  error,
  onConfirm,
  onClose,
  children,
}: Props) => (
  <Modal title={title} isOpen={isOpen} onClose={onClose} role="alertdialog">
    <Stack gap={4}>
      <Text color="ui.secondary">{text}</Text>
      {children}
      <ErrorAlert message={error} />
      <Flex justify="flex-end" gap={2}>
        <Button variant="outline" onClick={onClose}>
          Скасувати
        </Button>
        <Button
          colorPalette="red"
          onClick={onConfirm}
          loading={isLoading}
          disabled={isConfirmDisabled}
        >
          {confirmLabel}
        </Button>
      </Flex>
    </Stack>
  </Modal>
);

export default ConfirmModal;
