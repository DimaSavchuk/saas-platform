import { Badge, Button, Table, Text } from '@chakra-ui/react';
import {
  TASK_PRIORITY_LABELS,
  TASK_PRIORITY_VARIANTS,
  TASK_STATUS_LABELS,
  TASK_STATUS_LIST,
} from '@/constants/tasks';
import { formatDueDate, isOverdue } from '@/helpers/date';
import { getOptions } from '@/helpers/options';
import type { Task, TaskStatus } from '@/types/api';
import Select from './Select';

interface Props {
  task: Task;
  projectName?: string | undefined;
  isEditable: boolean;
  onOpen: () => void;
  onStatusChange: (status: TaskStatus) => void;
  onDelete: () => void;
}

const TaskRow = ({
  task,
  projectName,
  isEditable,
  onOpen,
  onStatusChange,
  onDelete,
}: Props) => {
  const { title, status, priority, assigneeId: assignee, dueDate } = task;
  const isLate = Boolean(dueDate && status !== 'DONE' && isOverdue(dueDate));

  return (
    <Table.Row bg="transparent">
      <Table.Cell minW="48" maxW="80">
        <Button
          variant="plain"
          size="sm"
          h="auto"
          p={0}
          whiteSpace="normal"
          textAlign="start"
          justifyContent="flex-start"
          overflowWrap="anywhere"
          _hover={{ textDecoration: 'underline' }}
          onClick={onOpen}
        >
          {title}
        </Button>
        {projectName && (
          <Text fontSize="xs" color="ui.secondary">
            {projectName}
          </Text>
        )}
      </Table.Cell>
      <Table.Cell>
        {isEditable ? (
          <Select
            size="sm"
            width="32"
            aria-label={`Статус: ${title}`}
            options={getOptions(TASK_STATUS_LIST, TASK_STATUS_LABELS)}
            value={status}
            onChange={event => onStatusChange(event.target.value as TaskStatus)}
          />
        ) : (
          TASK_STATUS_LABELS[status]
        )}
      </Table.Cell>
      <Table.Cell>
        <Badge variant={TASK_PRIORITY_VARIANTS[priority]}>
          {TASK_PRIORITY_LABELS[priority]}
        </Badge>
      </Table.Cell>
      <Table.Cell color={assignee ? undefined : 'ui.secondary'}>
        {assignee?.name ?? 'Не призначено'}
      </Table.Cell>
      <Table.Cell color={isLate ? 'fg.error' : 'ui.secondary'}>
        {dueDate ? formatDueDate(dueDate) : '—'}
        {isLate && <Text fontSize="xs">Прострочено</Text>}
      </Table.Cell>
      <Table.Cell textAlign="end">
        {isEditable && (
          <Button
            size="xs"
            variant="ghost"
            colorPalette="red"
            aria-label={`Видалити: ${title}`}
            onClick={onDelete}
          >
            Видалити
          </Button>
        )}
      </Table.Cell>
    </Table.Row>
  );
};

export default TaskRow;
