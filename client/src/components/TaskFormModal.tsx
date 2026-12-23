import { Button, Fieldset, SimpleGrid, Stack } from '@chakra-ui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  TASK_PRIORITY_LABELS,
  TASK_PRIORITY_LIST,
  TASK_STATUS_LABELS,
  TASK_STATUS_LIST,
} from '@/constants/tasks';
import { getErrorMessage } from '@/helpers/apiError';
import { toDateInput } from '@/helpers/date';
import { getOptions } from '@/helpers/options';
import {
  useCreateTaskMutation,
  useUpdateTaskMutation,
} from '@/redux/api/taskApi';
import { taskSchema, type TaskFormValues } from '@/schemas/taskSchemas';
import type { Member, Project, Task, UpdateTaskBody } from '@/types/api';
import ErrorAlert from './ErrorAlert';
import FormField from './FormField';
import Modal from './Modal';
import SelectField from './SelectField';
import TextareaField from './TextareaField';

interface Props {
  slug: string;
  task?: Task;
  projectId?: string | undefined;
  projects: Project[];
  members: Member[];
  isReadOnly?: boolean;
  onClose: () => void;
}

const getAssigneeOptions = (members: Member[], task?: Task) => {
  const options = members.map(({ userId, name }) => ({
    value: userId,
    label: name,
  }));
  const assignee = task?.assigneeId;

  if (assignee && !options.some(({ value }) => value === assignee.id)) {
    options.push({
      value: assignee.id,
      label: `${assignee.name} (вже не в організації)`,
    });
  }
  return [{ value: '', label: 'Не призначено' }, ...options];
};

const getTitle = (task: Task | undefined, isReadOnly: boolean) => {
  if (!task) {
    return 'Нова задача';
  }
  return isReadOnly ? 'Задача' : 'Редагувати задачу';
};

const TaskFormModal = ({
  slug,
  task,
  projectId,
  projects,
  members,
  isReadOnly = false,
  onClose,
}: Props) => {
  const [createTask] = useCreateTaskMutation();
  const [updateTask] = useUpdateTaskMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      projectId: task?.projectId ?? projectId ?? '',
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'TODO',
      priority: task?.priority ?? 'MEDIUM',
      assigneeId: task?.assigneeId?.id ?? '',
      dueDate: toDateInput(task?.dueDate ?? null),
    },
  });

  const onSubmit = async (values: TaskFormValues) => {
    const { projectId: selectedProjectId, ...fields } = values;
    const body = {
      ...fields,
      assigneeId: fields.assigneeId || null,
      dueDate: fields.dueDate || null,
    };

    try {
      if (task) {
        const changes: UpdateTaskBody = Object.fromEntries(
          Object.entries(body).filter(
            ([key]) => dirtyFields[key as keyof TaskFormValues]
          )
        );

        if (Object.keys(changes).length > 0) {
          await updateTask({ slug, taskId: task.id, ...changes }).unwrap();
        }
      } else {
        await createTask({
          slug,
          projectId: selectedProjectId,
          ...body,
        }).unwrap();
      }
      onClose();
    } catch (error) {
      setError('root', {
        message: getErrorMessage(error, {
          400: 'Перевірте поля. Можливо, виконавець уже не в організації',
          403: 'У вас немає прав змінювати задачі',
          404: 'Задачу або проєкт уже видалено',
          409: 'Проєкт в архіві, його задачі не можна змінювати',
        }),
      });
    }
  };

  return (
    <Modal
      title={getTitle(task, isReadOnly)}
      size="md"
      isOpen
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Fieldset.Root disabled={isReadOnly}>
          <Stack gap={4}>
            <ErrorAlert message={errors.root?.message} />
            {!task && !projectId && (
              <SelectField
                label="Проєкт"
                options={[
                  { value: '', label: 'Оберіть проєкт' },
                  ...projects
                    .filter(({ status }) => status === 'ACTIVE')
                    .map(({ id, name }) => ({ value: id, label: name })),
                ]}
                error={errors.projectId?.message}
                {...register('projectId')}
              />
            )}
            <FormField
              label="Назва"
              error={errors.title?.message}
              {...register('title')}
            />
            <TextareaField
              label="Опис"
              error={errors.description?.message}
              {...register('description')}
            />
            <SimpleGrid columns={{ base: 1, sm: 2 }} gap={4}>
              <SelectField
                label="Статус"
                options={getOptions(TASK_STATUS_LIST, TASK_STATUS_LABELS)}
                {...register('status')}
              />
              <SelectField
                label="Пріоритет"
                options={getOptions(TASK_PRIORITY_LIST, TASK_PRIORITY_LABELS)}
                {...register('priority')}
              />
              <SelectField
                label="Виконавець"
                options={getAssigneeOptions(members, task)}
                {...register('assigneeId')}
              />
              <FormField
                label="Термін"
                type="date"
                error={errors.dueDate?.message}
                {...register('dueDate')}
              />
            </SimpleGrid>
            {!isReadOnly && (
              <Button type="submit" loading={isSubmitting}>
                {task ? 'Зберегти' : 'Створити'}
              </Button>
            )}
          </Stack>
        </Fieldset.Root>
      </form>
    </Modal>
  );
};

export default TaskFormModal;
