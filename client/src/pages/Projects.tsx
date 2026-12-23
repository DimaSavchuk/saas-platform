import { useState } from 'react';
import {
  Badge,
  Button,
  Center,
  Flex,
  Heading,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Link } from 'react-router';
import Card from '@/components/Card';
import ErrorAlert from '@/components/ErrorAlert';
import Pagination from '@/components/Pagination';
import ProjectFormModal from '@/components/ProjectFormModal';
import SearchInput from '@/components/SearchInput';
import Select from '@/components/Select';
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_LIST,
} from '@/constants/projects';
import { canManageProjects } from '@/constants/roles';
import { orgProjectPath } from '@/constants/routes';
import { getErrorMessage } from '@/helpers/apiError';
import { formatDate } from '@/helpers/date';
import { pickValue } from '@/helpers/options';
import { useListParams, useOrganization, usePageTitle } from '@/hooks';
import { useGetProjectsQuery } from '@/redux/api/projectApi';
import type { OrganizationSummary } from '@/types/api';

const PAGE_SIZE = 12;
const STATUS_OPTIONS = [
  { value: '', label: 'Усі проєкти' },
  { value: 'ACTIVE', label: 'Активні' },
  { value: 'ARCHIVED', label: 'В архіві' },
];

const ProjectsList = ({
  organization,
}: {
  organization: OrganizationSummary;
}) => {
  const { slug, role } = organization;
  const { params, page, setParam, setPage } = useListParams();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const search = params.get('search') || undefined;
  const status = pickValue(params.get('status'), PROJECT_STATUS_LIST);
  const { data, isLoading, isFetching, error } = useGetProjectsQuery(
    { slug, page, limit: PAGE_SIZE, search, status },
    { refetchOnMountOrArgChange: true }
  );

  return (
    <Stack gap={4}>
      <Flex gap={2} wrap="wrap">
        <SearchInput
          label="Пошук проєктів"
          defaultValue={search ?? ''}
          onSearch={value => setParam('search', value)}
        />
        <Select
          size="sm"
          width="40"
          aria-label="Фільтр: Статус"
          options={STATUS_OPTIONS}
          value={status ?? ''}
          onChange={event => setParam('status', event.target.value)}
        />
        {canManageProjects(role) && (
          <Button size="sm" onClick={() => setIsCreateOpen(true)}>
            Новий проєкт
          </Button>
        )}
      </Flex>
      <ErrorAlert message={error ? getErrorMessage(error) : null} />
      {isLoading && (
        <Center py={12}>
          <Spinner />
        </Center>
      )}
      {data && data.items.length === 0 && (
        <Card>
          <Text textAlign="center" color="ui.secondary">
            {search || status ? 'Нічого не знайдено' : 'Проєктів поки немає'}
          </Text>
        </Card>
      )}
      {data && data.items.length > 0 && (
        <SimpleGrid
          columns={{ base: 1, md: 2, lg: 3 }}
          gap={4}
          opacity={isFetching ? 0.6 : 1}
        >
          {data.items.map(project => (
            <Link key={project.id} to={orgProjectPath(slug, project.id)}>
              <Card isInteractive>
                <Stack gap={2}>
                  <Flex align="center" justify="space-between" gap={2}>
                    <Heading as="h2" size="md" truncate>
                      {project.name}
                    </Heading>
                    {project.status === 'ARCHIVED' && (
                      <Badge flexShrink={0}>
                        {PROJECT_STATUS_LABELS.ARCHIVED}
                      </Badge>
                    )}
                  </Flex>
                  <Text fontSize="sm" color="ui.secondary" lineClamp={2}>
                    {project.description || 'Без опису'}
                  </Text>
                  <Text fontSize="xs" color="ui.secondary">
                    Створено {formatDate(project.createdAt)}
                  </Text>
                </Stack>
              </Card>
            </Link>
          ))}
        </SimpleGrid>
      )}
      {data && (
        <Pagination
          pagination={data.pagination}
          page={page}
          onPageChange={setPage}
        />
      )}
      {isCreateOpen && (
        <ProjectFormModal slug={slug} onClose={() => setIsCreateOpen(false)} />
      )}
    </Stack>
  );
};

const Projects = () => {
  const organization = useOrganization();
  usePageTitle('Проєкти', organization?.name);

  return organization ? (
    <ProjectsList key={organization.id} organization={organization} />
  ) : null;
};

export default Projects;
