import { Button, Flex, Stack, Text } from '@chakra-ui/react';
import ErrorAlert from './ErrorAlert';
import Modal from './Modal';

interface Props {
  title: string;
  text: string;
  confirmLabel: string;
  isOpen: boolean;
  isLoading: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

const ConfirmModal = ({
  title,
  text,
  confirmLabel,
  isOpen,
  isLoading,
  error,
  onConfirm,
  onClose,
}: Props) => (
  <Modal title={title} isOpen={isOpen} onClose={onClose} role="alertdialog">
    <Stack gap={4}>
      <Text color="ui.secondary">{text}</Text>
      <ErrorAlert message={error} />
      <Flex justify="flex-end" gap={2}>
        <Button variant="outline" onClick={onClose}>
          Скасувати
        </Button>
        <Button colorPalette="red" onClick={onConfirm} loading={isLoading}>
          {confirmLabel}
        </Button>
      </Flex>
    </Stack>
  </Modal>
);

export default ConfirmModal;
