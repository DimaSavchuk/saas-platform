import { getErrorMessage } from '@/helpers/apiError';
import { useDeleteTaskMutation } from '@/redux/api/taskApi';
import type { Task } from '@/types/api';
import ConfirmModal from './ConfirmModal';

interface Props {
  slug: string;
  task: Task;
  onClose: () => void;
}

const DeleteTaskModal = ({ slug, task, onClose }: Props) => {
  const [deleteTask, { isLoading, error }] = useDeleteTaskMutation();

  const handleConfirm = async () => {
    const result = await deleteTask({ slug, taskId: task.id });

    if (!result.error) {
      onClose();
    }
  };

  return (
    <ConfirmModal
      title="Видалити задачу?"
      text={`«${task.title}» буде видалено назавжди.`}
      confirmLabel="Видалити"
      isOpen
      isLoading={isLoading}
      error={
        error
          ? getErrorMessage(error, {
              403: 'У вас немає прав видалити задачу',
              404: 'Задачу вже видалено',
            })
          : null
      }
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  );
};

export default DeleteTaskModal;
