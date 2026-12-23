import { baseApi } from './baseApi';
import type {
  CreateTaskBody,
  Paginated,
  PaginatedResponse,
  Task,
  TasksParams,
  TaskStatus,
  UpdateTaskBody,
} from '@/types/api';

interface TaskParams {
  slug: string;
  taskId: string;
}

const getTaskTags = (slug: string) => [{ type: 'Tasks' as const, id: slug }];

export const taskApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getTasks: build.query<Paginated<Task>, TasksParams>({
      query: ({ slug, ...params }) => ({ url: `/orgs/${slug}/tasks`, params }),
      transformResponse: ({ data, pagination }: PaginatedResponse<Task>) => ({
        items: data,
        pagination,
      }),
      providesTags: (_result, _error, { slug }) => getTaskTags(slug),
    }),
    createTask: build.mutation<void, CreateTaskBody & { slug: string }>({
      query: ({ slug, ...body }) => ({
        url: `/orgs/${slug}/tasks`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { slug }) => getTaskTags(slug),
    }),
    updateTask: build.mutation<void, UpdateTaskBody & TaskParams>({
      query: ({ slug, taskId, ...body }) => ({
        url: `/orgs/${slug}/tasks/${taskId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { slug }) => getTaskTags(slug),
    }),
    updateTaskStatus: build.mutation<void, TaskParams & { status: TaskStatus }>(
      {
        query: ({ slug, taskId, status }) => ({
          url: `/orgs/${slug}/tasks/${taskId}`,
          method: 'PATCH',
          body: { status },
        }),
        onQueryStarted: async (
          { slug, taskId, status },
          { dispatch, getState, queryFulfilled }
        ) => {
          const patches = taskApi.util
            .selectInvalidatedBy(getState(), getTaskTags(slug))
            .filter(({ endpointName }) => endpointName === 'getTasks')
            .map(({ originalArgs }) =>
              dispatch(
                taskApi.util.updateQueryData(
                  'getTasks',
                  originalArgs as TasksParams,
                  draft => {
                    const task = draft.items.find(({ id }) => id === taskId);

                    if (task) {
                      task.status = status;
                    }
                  }
                )
              )
            );

          try {
            await queryFulfilled;
          } catch {
            patches.forEach(patch => patch.undo());
          }
        },
        invalidatesTags: (_result, _error, { slug }) => getTaskTags(slug),
      }
    ),
    deleteTask: build.mutation<void, TaskParams>({
      query: ({ slug, taskId }) => ({
        url: `/orgs/${slug}/tasks/${taskId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { slug }) => getTaskTags(slug),
    }),
  }),
});

export const {
  useGetTasksQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation,
} = taskApi;
