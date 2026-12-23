import { useState } from 'react';
import {
  Button,
  Center,
  Flex,
  Heading,
  Spinner,
  Stack,
  Table,
  Text,
} from '@chakra-ui/react';
import { canEditTasks } from '@/constants/roles';
import { TASK_PRIORITY_LIST, TASK_STATUS_LIST } from '@/constants/tasks';
import { getErrorMessage } from '@/helpers/apiError';
import { pickValue } from '@/helpers/options';
import { useListParams } from '@/hooks';
import { useGetMembersQuery } from '@/redux/api/organizationApi';
import { useGetProjectsQuery } from '@/redux/api/projectApi';
import {
  useGetTasksQuery,
  useUpdateTaskStatusMutation,
} from '@/redux/api/taskApi';
import type { OrganizationSummary, Project, Task } from '@/types/api';
import Card from './Card';
import DeleteTaskModal from './DeleteTaskModal';
import ErrorAlert from './ErrorAlert';
import Pagination from './Pagination';
import TaskFilters from './TaskFilters';
import TaskFormModal from './TaskFormModal';
import TaskRow from './TaskRow';

interface Props {
  organization: OrganizationSummary;
  project?: Project;
}

const MAX_PROJECTS = 100;

const TaskList = ({ organization, project }: Props) => {
  const { slug, role } = organization;
  const { params, page, setParam, setPage } = useListParams();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [openedTask, setOpenedTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const { data, isLoading, isFetching, error } = useGetTasksQuery(
    {
      slug,
      page,
      projectId: project?.id ?? (params.get('projectId') || undefined),
      search: params.get('search') || undefined,
      status: pickValue(params.get('status'), TASK_STATUS_LIST),
      priority: pickValue(params.get('priority'), TASK_PRIORITY_LIST),
      assigneeId: params.get('assigneeId') || undefined,
      sort: pickValue(params.get('sort'), ['createdAt', 'dueDate']),
    },
    { refetchOnMountOrArgChange: true }
  );
  const { data: projectsData } = useGetProjectsQuery(
    { slug, limit: MAX_PROJECTS },
    { skip: Boolean(project) }
  );
  const { data: members = [] } = useGetMembersQuery(slug);
  const [updateStatus, { error: statusError }] = useUpdateTaskStatusMutation();

  const projects = project ? [project] : (projectsData?.items ?? []);
  const canEdit = canEditTasks(role);
  const canCreate = canEdit && project?.status !== 'ARCHIVED';
  const hasFilters = [...params.keys()].some(key => key !== 'page');

  const isEditable = (task: Task) =>
    canEdit &&
    projects.find(({ id }) => id === task.projectId)?.status !== 'ARCHIVED';

  return (
    <Card>
      <Stack gap={4}>
        <Flex align="center" justify="space-between" gap={4}>
          <Heading as="h2" size="lg">
            Задачі{data && ` (${data.pagination.total})`}
          </Heading>
          {canCreate && (
            <Button size="sm" onClick={() => setIsCreateOpen(true)}>
              Нова задача
            </Button>
          )}
        </Flex>
        <TaskFilters
          params={params}
          members={members}
          projects={project ? undefined : projects}
          onChange={setParam}
        />
        <ErrorAlert message={error ? getErrorMessage(error) : null} />
        <ErrorAlert
          message={
            statusError
              ? getErrorMessage(statusError, {
                  403: 'У вас немає прав змінювати задачі',
                  404: 'Задачу вже видалено',
                  409: 'Проєкт в архіві, його задачі не можна змінювати',
                })
              : null
          }
        />
        {isLoading && (
          <Center py={8}>
            <Spinner />
          </Center>
        )}
        {data && data.items.length === 0 && (
          <Text py={6} textAlign="center" color="ui.secondary">
            {hasFilters ? 'Нічого не знайдено' : 'Задач поки немає'}
          </Text>
        )}
        {data && data.items.length > 0 && (
          <Table.ScrollArea opacity={isFetching ? 0.6 : 1}>
            <Table.Root size="sm">
              <Table.Header>
                <Table.Row bg="transparent">
                  <Table.ColumnHeader>Задача</Table.ColumnHeader>
                  <Table.ColumnHeader>Статус</Table.ColumnHeader>
                  <Table.ColumnHeader>Пріоритет</Table.ColumnHeader>
                  <Table.ColumnHeader>Виконавець</Table.ColumnHeader>
                  <Table.ColumnHeader>Термін</Table.ColumnHeader>
                  <Table.ColumnHeader aria-label="Дії" />
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {data.items.map(task => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    projectName={
                      project
                        ? undefined
                        : projects.find(({ id }) => id === task.projectId)?.name
                    }
                    isEditable={isEditable(task)}
                    onOpen={() => setOpenedTask(task)}
                    onStatusChange={status =>
                      updateStatus({ slug, taskId: task.id, status })
                    }
                    onDelete={() => setTaskToDelete(task)}
                  />
                ))}
              </Table.Body>
            </Table.Root>
          </Table.ScrollArea>
        )}
        {data && (
          <Pagination
            pagination={data.pagination}
            page={page}
            onPageChange={setPage}
          />
        )}
      </Stack>
      {isCreateOpen && (
        <TaskFormModal
          slug={slug}
          projectId={project?.id}
          projects={projects}
          members={members}
          onClose={() => setIsCreateOpen(false)}
        />
      )}
      {openedTask && (
        <TaskFormModal
          slug={slug}
          task={openedTask}
          projects={projects}
          members={members}
          isReadOnly={!isEditable(openedTask)}
          onClose={() => setOpenedTask(null)}
        />
      )}
      {taskToDelete && (
        <DeleteTaskModal
          slug={slug}
          task={taskToDelete}
          onClose={() => setTaskToDelete(null)}
        />
      )}
    </Card>
  );
};

export default TaskList;
