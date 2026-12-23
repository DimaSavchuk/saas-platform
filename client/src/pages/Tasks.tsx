import TaskList from '@/components/TaskList';
import { useOrganization, usePageTitle } from '@/hooks';

const Tasks = () => {
  const organization = useOrganization();
  usePageTitle('Задачі', organization?.name);

  return organization ? (
    <TaskList key={organization.id} organization={organization} />
  ) : null;
};

export default Tasks;
