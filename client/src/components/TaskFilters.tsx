import { Flex } from '@chakra-ui/react';
import {
  TASK_PRIORITY_LABELS,
  TASK_PRIORITY_LIST,
  TASK_STATUS_LABELS,
  TASK_STATUS_LIST,
} from '@/constants/tasks';
import { getOptions } from '@/helpers/options';
import type { Member, Project } from '@/types/api';
import SearchInput from './SearchInput';
import Select from './Select';

interface Props {
  params: URLSearchParams;
  members: Member[];
  projects?: Project[] | undefined;
  onChange: (key: string, value: string) => void;
}

const TaskFilters = ({ params, members, projects, onChange }: Props) => {
  const filters = [
    ...(projects
      ? [
          {
            key: 'projectId',
            label: 'Проєкт',
            options: [
              { value: '', label: 'Усі проєкти' },
              ...projects.map(({ id, name }) => ({ value: id, label: name })),
            ],
          },
        ]
      : []),
    {
      key: 'status',
      label: 'Статус',
      options: [
        { value: '', label: 'Усі статуси' },
        ...getOptions(TASK_STATUS_LIST, TASK_STATUS_LABELS),
      ],
    },
    {
      key: 'priority',
      label: 'Пріоритет',
      options: [
        { value: '', label: 'Усі пріоритети' },
        ...getOptions(TASK_PRIORITY_LIST, TASK_PRIORITY_LABELS),
      ],
    },
    {
      key: 'assigneeId',
      label: 'Виконавець',
      options: [
        { value: '', label: 'Усі виконавці' },
        { value: 'me', label: 'Мої задачі' },
        ...members.map(({ userId, name }) => ({ value: userId, label: name })),
      ],
    },
    {
      key: 'sort',
      label: 'Сортування',
      options: [
        { value: '', label: 'Спочатку нові' },
        { value: 'createdAt', label: 'Спочатку старі' },
        { value: 'dueDate', label: 'За терміном' },
      ],
    },
  ];

  return (
    <Flex gap={2} wrap="wrap">
      <SearchInput
        label="Пошук задач"
        defaultValue={params.get('search') ?? ''}
        onSearch={value => onChange('search', value)}
      />
      {filters.map(({ key, label, options }) => (
        <Select
          key={key}
          size="sm"
          width="40"
          aria-label={`Фільтр: ${label}`}
          options={options}
          value={params.get(key) ?? ''}
          onChange={event => onChange(key, event.target.value)}
        />
      ))}
    </Flex>
  );
};

export default TaskFilters;
