import { useState } from 'react';
import {
  Badge,
  Button,
  Center,
  Flex,
  Heading,
  Spinner,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Link, useParams } from 'react-router';
import Card from '@/components/Card';
import DeleteProjectModal from '@/components/DeleteProjectModal';
import ErrorAlert from '@/components/ErrorAlert';
import ProjectFormModal from '@/components/ProjectFormModal';
import TaskList from '@/components/TaskList';
import { PROJECT_STATUS_LABELS } from '@/constants/projects';
import { canManageProjects } from '@/constants/roles';
import { orgProjectsPath } from '@/constants/routes';
import { getErrorMessage } from '@/helpers/apiError';
import { useOrganization, usePageTitle } from '@/hooks';
import {
  useGetProjectQuery,
  useUpdateProjectMutation,
} from '@/redux/api/projectApi';
import type { OrganizationSummary } from '@/types/api';

interface Props {
  organization: OrganizationSummary;
  projectId: string;
}

const ProjectDetails = ({ organization, projectId }: Props) => {
  const { slug, role } = organization;
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { data: project, error } = useGetProjectQuery(
    { slug, projectId },
    { refetchOnMountOrArgChange: true }
  );
  usePageTitle(project?.name, organization.name);

  const [updateProject, { isLoading: isUpdating, error: updateError }] =
    useUpdateProjectMutation();

  if (error) {
    return (
      <Card>
        <Stack gap={4} align="flex-start">
          <Heading as="h2" size="lg">
            {getErrorMessage(error, {
              400: 'Проєкт не знайдено',
              404: 'Проєкт не знайдено',
            })}
          </Heading>
          <Button asChild size="sm" variant="outline">
            <Link to={orgProjectsPath(slug)}>До проєктів</Link>
          </Button>
        </Stack>
      </Card>
    );
  }

  if (!project) {
    return (
      <Center py={12}>
        <Spinner />
      </Center>
    );
  }

  const isArchived = project.status === 'ARCHIVED';

  return (
    <Stack gap={5}>
      <Card>
        <Stack gap={3}>
          <Flex align="center" gap={3}>
            <Heading as="h2" size="xl" overflowWrap="anywhere">
              {project.name}
            </Heading>
            {isArchived && <Badge>{PROJECT_STATUS_LABELS.ARCHIVED}</Badge>}
          </Flex>
          <Text
            color="ui.secondary"
            whiteSpace="pre-wrap"
            overflowWrap="anywhere"
          >
            {project.description || 'Без опису'}
          </Text>
          {isArchived && (
            <Text fontSize="sm">
              Проєкт в архіві, тому його задачі доступні лише для перегляду.
            </Text>
          )}
          <ErrorAlert
            message={
              updateError
                ? getErrorMessage(updateError, {
                    403: 'У вас немає прав змінювати проєкти',
                  })
                : null
            }
          />
          {canManageProjects(role) && (
            <Flex gap={2} wrap="wrap">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsEditOpen(true)}
              >
                Редагувати
              </Button>
              <Button
                size="sm"
                variant="outline"
                loading={isUpdating}
                onClick={() =>
                  updateProject({
                    slug,
                    projectId,
                    status: isArchived ? 'ACTIVE' : 'ARCHIVED',
                  })
                }
              >
                {isArchived ? 'Відновити' : 'В архів'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                colorPalette="red"
                onClick={() => setIsDeleteOpen(true)}
              >
                Видалити
              </Button>
            </Flex>
          )}
        </Stack>
      </Card>
      <TaskList organization={organization} project={project} />
      {isEditOpen && (
        <ProjectFormModal
          slug={slug}
          project={project}
          onClose={() => setIsEditOpen(false)}
        />
      )}
      {isDeleteOpen && (
        <DeleteProjectModal
          slug={slug}
          project={project}
          onClose={() => setIsDeleteOpen(false)}
        />
      )}
    </Stack>
  );
};

const Project = () => {
  const organization = useOrganization();
  const { projectId } = useParams();

  return organization && projectId ? (
    <ProjectDetails
      key={projectId}
      organization={organization}
      projectId={projectId}
    />
  ) : null;
};

export default Project;
