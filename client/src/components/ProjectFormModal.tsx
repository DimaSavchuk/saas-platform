import { Button, Stack } from '@chakra-ui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { getErrorMessage, getErrorStatus } from '@/helpers/apiError';
import {
  useCreateProjectMutation,
  useUpdateProjectMutation,
} from '@/redux/api/projectApi';
import {
  projectSchema,
  type ProjectFormValues,
} from '@/schemas/projectSchemas';
import type { Project } from '@/types/api';
import ErrorAlert from './ErrorAlert';
import FormField from './FormField';
import Modal from './Modal';
import TextareaField from './TextareaField';

interface Props {
  slug: string;
  project?: Project;
  onClose: () => void;
}

const ProjectFormModal = ({ slug, project, onClose }: Props) => {
  const [createProject] = useCreateProjectMutation();
  const [updateProject] = useUpdateProjectMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project?.name ?? '',
      description: project?.description ?? '',
    },
  });

  const onSubmit = async (values: ProjectFormValues) => {
    try {
      if (project) {
        await updateProject({
          slug,
          projectId: project.id,
          ...values,
        }).unwrap();
      } else {
        await createProject({ slug, ...values }).unwrap();
      }
      onClose();
    } catch (error) {
      if (getErrorStatus(error) === 409) {
        setError(
          'name',
          { message: 'Проєкт з такою назвою вже існує' },
          { shouldFocus: true }
        );
        return;
      }
      setError('root', {
        message: getErrorMessage(error, {
          403: 'У вас немає прав змінювати проєкти',
          404: 'Проєкт уже видалено',
        }),
      });
    }
  };

  return (
    <Modal
      title={project ? 'Редагувати проєкт' : 'Новий проєкт'}
      isOpen
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap={4}>
          <ErrorAlert message={errors.root?.message} />
          <FormField
            label="Назва"
            error={errors.name?.message}
            {...register('name')}
          />
          <TextareaField
            label="Опис"
            error={errors.description?.message}
            {...register('description')}
          />
          <Button type="submit" loading={isSubmitting}>
            {project ? 'Зберегти' : 'Створити'}
          </Button>
        </Stack>
      </form>
    </Modal>
  );
};

export default ProjectFormModal;
