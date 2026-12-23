import { baseApi } from './baseApi';
import type {
  ApiResponse,
  CreateProjectBody,
  Paginated,
  PaginatedResponse,
  Project,
  ProjectsParams,
  UpdateProjectBody,
} from '@/types/api';

interface ProjectParams {
  slug: string;
  projectId: string;
}

const getProjectTags = (slug: string) => [
  { type: 'Projects' as const, id: slug },
];

export const projectApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getProjects: build.query<Paginated<Project>, ProjectsParams>({
      query: ({ slug, ...params }) => ({
        url: `/orgs/${slug}/projects`,
        params,
      }),
      transformResponse: ({
        data,
        pagination,
      }: PaginatedResponse<Project>) => ({
        items: data,
        pagination,
      }),
      providesTags: (_result, _error, { slug }) => getProjectTags(slug),
    }),
    getProject: build.query<Project, ProjectParams>({
      query: ({ slug, projectId }) => `/orgs/${slug}/projects/${projectId}`,
      transformResponse: (response: ApiResponse<Project>) => response.data,
      providesTags: (_result, _error, { slug }) => getProjectTags(slug),
    }),
    createProject: build.mutation<
      Project,
      CreateProjectBody & { slug: string }
    >({
      query: ({ slug, ...body }) => ({
        url: `/orgs/${slug}/projects`,
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<Project>) => response.data,
      invalidatesTags: (_result, _error, { slug }) => getProjectTags(slug),
    }),
    updateProject: build.mutation<Project, UpdateProjectBody & ProjectParams>({
      query: ({ slug, projectId, ...body }) => ({
        url: `/orgs/${slug}/projects/${projectId}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<Project>) => response.data,
      invalidatesTags: (_result, _error, { slug }) => getProjectTags(slug),
    }),
    deleteProject: build.mutation<void, ProjectParams>({
      query: ({ slug, projectId }) => ({
        url: `/orgs/${slug}/projects/${projectId}`,
        method: 'DELETE',
      }),
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
} = projectApi;
