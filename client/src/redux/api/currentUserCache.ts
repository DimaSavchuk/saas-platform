import { authApi } from './authApi';
import type { CurrentUser, OrganizationWithRole } from '@/types/api';

export const patchCurrentUser = (recipe: (draft: CurrentUser) => void) =>
  authApi.util.updateQueryData('current', undefined, recipe);

export const addOrganization = ({ organization, role }: OrganizationWithRole) =>
  patchCurrentUser(draft => {
    const { id, name, slug } = organization;

    draft.organizations.push({ id, name, slug, role });
    draft.user.lastOrganizationId = id;
  });

export const removeOrganization = (slug: string) =>
  patchCurrentUser(draft => {
    draft.organizations = draft.organizations.filter(org => org.slug !== slug);
  });
