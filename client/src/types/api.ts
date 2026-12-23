export type Role = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface ApiError {
  code: number;
  message: string;
  details?: Record<string, string[]>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  lastOrganizationId: string | null;
}

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  role: Role;
}

export interface CurrentUser {
  user: User;
  organizations: OrganizationSummary[];
}

export interface Credentials {
  email: string;
  password: string;
}

export interface RegisterBody extends Credentials {
  name: string;
  organizationName: string;
}

export interface OrganizationWithRole {
  organization: { id: string; name: string; slug: string };
  role: Role;
}

export interface CreateOrganizationBody {
  name: string;
}

export interface Member {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: Role;
  joinedAt: string;
}

export interface Invitation {
  id: string;
  email: string;
  role: Role;
  expiresAt: string;
}

export interface CreateInvitationBody {
  email: string;
  role: Role;
}

export interface CreatedInvitation {
  invitation: Invitation;
  inviteUrl?: string;
}

export interface InvitationPreview {
  organization: { name: string; slug: string };
  email: string;
  role: Role;
  expiresAt: string;
}
