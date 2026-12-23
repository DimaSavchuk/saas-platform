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
  emailSent: boolean;
  inviteUrl?: string;
}

export interface InvitationPreview {
  organization: { name: string; slug: string };
  email: string;
  role: Role;
  expiresAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

export type ProjectStatus = 'ACTIVE' | 'ARCHIVED';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  createdAt: string;
}

export interface ProjectsParams {
  slug: string;
  page?: number;
  limit?: number;
  search?: string | undefined;
  status?: ProjectStatus | undefined;
}

export interface CreateProjectBody {
  name: string;
  description?: string;
}

export interface UpdateProjectBody extends Partial<CreateProjectBody> {
  status?: ProjectStatus;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface TaskAssignee {
  id: string;
  name: string;
  email: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: TaskAssignee | null;
  dueDate: string | null;
  createdAt: string;
}

export interface TasksParams {
  slug: string;
  page?: number;
  limit?: number;
  search?: string | undefined;
  projectId?: string | undefined;
  status?: TaskStatus | undefined;
  priority?: TaskPriority | undefined;
  assigneeId?: string | undefined;
  sort?: string | undefined;
}

export interface UpdateTaskBody {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string | null;
}

export interface CreateTaskBody extends UpdateTaskBody {
  projectId: string;
  title: string;
}
