import { baseApi } from './baseApi';
import { addOrganization } from './currentUserCache';
import type {
  ApiResponse,
  CreatedInvitation,
  CreateInvitationBody,
  Invitation,
  InvitationPreview,
  OrganizationWithRole,
} from '@/types/api';

const getInvitationTags = (slug: string) => [
  { type: 'Invitations' as const, id: slug },
];

export const invitationApi = baseApi.injectEndpoints({
  endpoints: build => ({
    getInvitations: build.query<Invitation[], string>({
      query: slug => `/orgs/${slug}/invitations`,
      transformResponse: (response: ApiResponse<Invitation[]>) => response.data,
      providesTags: (_result, _error, slug) => getInvitationTags(slug),
    }),
    createInvitation: build.mutation<
      CreatedInvitation,
      CreateInvitationBody & { slug: string }
    >({
      query: ({ slug, ...body }) => ({
        url: `/orgs/${slug}/invitations`,
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<CreatedInvitation>) =>
        response.data,
      invalidatesTags: (_result, _error, { slug }) => getInvitationTags(slug),
    }),
    revokeInvitation: build.mutation<
      void,
      { slug: string; invitationId: string }
    >({
      query: ({ slug, invitationId }) => ({
        url: `/orgs/${slug}/invitations/${invitationId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { slug }) => getInvitationTags(slug),
    }),
    getInvitationPreview: build.query<InvitationPreview, string>({
      query: token => `/invitations/${token}`,
      transformResponse: (response: ApiResponse<InvitationPreview>) =>
        response.data,
    }),
    acceptInvitation: build.mutation<OrganizationWithRole, string>({
      query: token => ({
        url: `/invitations/${token}/accept`,
        method: 'POST',
      }),
      transformResponse: (response: ApiResponse<OrganizationWithRole>) =>
        response.data,
      onQueryStarted: async (_token, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;

          dispatch(addOrganization(data));
        } catch {
          return;
        }
      },
    }),
  }),
});

export const {
  useGetInvitationsQuery,
  useCreateInvitationMutation,
  useRevokeInvitationMutation,
  useGetInvitationPreviewQuery,
  useAcceptInvitationMutation,
} = invitationApi;
