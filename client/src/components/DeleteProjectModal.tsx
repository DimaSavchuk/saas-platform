import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { orgProjectsPath } from '@/constants/routes';
import { getErrorMessage } from '@/helpers/apiError';
import { baseApi } from '@/redux/api/baseApi';
import { useDeleteProjectMutation } from '@/redux/api/projectApi';
import type { Project } from '@/types/api';
import ConfirmModal from './ConfirmModal';

interface Props {
  slug: string;
  project: Project;
  onClose: () => void;
}

const DeleteProjectModal = ({ slug, project, onClose }: Props) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [deleteProject, { isLoading, error }] = useDeleteProjectMutation();

  const handleConfirm = async () => {
    const result = await deleteProject({ slug, projectId: project.id });

    if (!result.error) {
      await navigate(orgProjectsPath(slug), { replace: true });
      dispatch(
        baseApi.util.invalidateTags([
          { type: 'Projects', id: slug },
          { type: 'Tasks', id: slug },
        ])
      );
    }
  };

  return (
    <ConfirmModal
      title="Видалити проєкт?"
      text={`«${project.name}» і всі його задачі буде видалено назавжди. Щоб зберегти дані, перенесіть проєкт в архів.`}
      confirmLabel="Видалити"
      isOpen
      isLoading={isLoading}
      error={
        error
          ? getErrorMessage(error, {
              403: 'У вас немає прав видалити проєкт',
              404: 'Проєкт уже видалено',
            })
          : null
      }
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  );
};

export default DeleteProjectModal;
