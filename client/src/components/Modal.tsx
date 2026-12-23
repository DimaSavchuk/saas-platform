import type { ReactNode } from 'react';
import { CloseButton, Dialog, Portal } from '@chakra-ui/react';

interface Props {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  size?: 'sm' | 'md';
  role?: 'dialog' | 'alertdialog';
  children: ReactNode;
}

const Modal = ({
  title,
  isOpen,
  onClose,
  size = 'sm',
  role = 'dialog',
  children,
}: Props) => (
  <Dialog.Root
    open={isOpen}
    onOpenChange={({ open }) => !open && onClose()}
    role={role}
    placement="center"
    size={size}
    lazyMount
    unmountOnExit
  >
    <Portal>
      <Dialog.Backdrop bg="blackAlpha.400" backdropFilter="blur(4px)" />
      <Dialog.Positioner px={4}>
        <Dialog.Content borderRadius="card" bg="ui.surface">
          <Dialog.Header>
            <Dialog.Title>{title}</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body pb={6}>{children}</Dialog.Body>
          <Dialog.CloseTrigger asChild>
            <CloseButton size="sm" aria-label="Закрити" />
          </Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Positioner>
    </Portal>
  </Dialog.Root>
);

export default Modal;
