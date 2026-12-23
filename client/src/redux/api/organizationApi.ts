import { authApi } from './authApi';
import { baseApi } from './baseApi';
import type {
  ApiResponse,
  CreateOrganizationBody,
  CurrentUser,
  Member,
  OrganizationWithRole,
  Role,
} from '@/types/api';

interface MemberParams {
  slug: string;
  memberId: string;
}

const patchCurrentUser = (recipe: (draft: CurrentUser) => void) =>
  authApi.util.updateQueryData('current', undefined, recipe);

const getMemberTags = (slug: string, error: unknown) => [
  { type: 'Members' as const, id: slug },
  ...(error ? (['CurrentUser'] as const) : []),
];

export const organizationApi = baseApi.injectEndpoints({
  endpoints: build => ({
    createOrganization: build.mutation<
      OrganizationWithRole,
      CreateOrganizationBody
    >({
      query: body => ({ url: '/orgs', method: 'POST', body }),
      transformResponse: (response: ApiResponse<OrganizationWithRole>) =>
        response.data,
      onQueryStarted: async (_body, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;
          const { id, name, slug } = data.organization;

          dispatch(
            patchCurrentUser(draft => {
              draft.organizations.push({ id, name, slug, role: data.role });
              draft.user.lastOrganizationId = id;
            })
          );
        } catch {
          return;
        }
      },
    }),
    switchOrganization: build.mutation<OrganizationWithRole, string>({
      query: slug => ({ url: `/orgs/${slug}/switch`, method: 'POST' }),
      transformResponse: (response: ApiResponse<OrganizationWithRole>) =>
        response.data,
      onQueryStarted: async (_slug, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;

          dispatch(
            patchCurrentUser(draft => {
              draft.user.lastOrganizationId = data.organization.id;
            })
          );
        } catch {
          return;
        }
      },
    }),
    leaveOrganization: build.mutation<void, string>({
      query: slug => ({ url: `/orgs/${slug}/leave`, method: 'POST' }),
      onQueryStarted: async (slug, { dispatch, queryFulfilled }) => {
        try {
          await queryFulfilled;
          dispatch(
            patchCurrentUser(draft => {
              draft.organizations = draft.organizations.filter(
                org => org.slug !== slug
              );
            })
          );
        } catch {
          return;
        }
      },
    }),
    getMembers: build.query<Member[], string>({
      query: slug => `/orgs/${slug}/members`,
      transformResponse: (response: ApiResponse<Member[]>) => response.data,
      providesTags: (_result, _error, slug) => [{ type: 'Members', id: slug }],
    }),
    updateMemberRole: build.mutation<void, MemberParams & { role: Role }>({
      query: ({ slug, memberId, role }) => ({
        url: `/orgs/${slug}/members/${memberId}`,
        method: 'PATCH',
        body: { role },
      }),
      onQueryStarted: async (
        { slug, memberId, role },
        { dispatch, queryFulfilled }
      ) => {
        const patch = dispatch(
          organizationApi.util.updateQueryData('getMembers', slug, draft => {
            const member = draft.find(({ id }) => id === memberId);

            if (member) {
              member.role = role;
            }
          })
        );

        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_result, error, { slug }) => getMemberTags(slug, error),
    }),
    removeMember: build.mutation<void, MemberParams>({
      query: ({ slug, memberId }) => ({
        url: `/orgs/${slug}/members/${memberId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, error, { slug }) => getMemberTags(slug, error),
    }),
  }),
});

export const {
  useCreateOrganizationMutation,
  useSwitchOrganizationMutation,
  useLeaveOrganizationMutation,
  useGetMembersQuery,
  useUpdateMemberRoleMutation,
  useRemoveMemberMutation,
} = organizationApi;
