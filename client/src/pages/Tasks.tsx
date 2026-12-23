import TaskList from '@/components/TaskList';
import { useOrganization } from '@/hooks';

const Tasks = () => {
  const organization = useOrganization();

  return organization ? (
    <TaskList key={organization.id} organization={organization} />
  ) : null;
};

export default Tasks;
