// Types for Role API

export interface Role {
  client_type_id: string;
  created_at: string;
  id: string;
  name: string;
  updated_at: string;
}

export interface Pagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

// Request types
export interface GetRolesQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
  client_type_id?: string;
}

export interface CreateRoleRequest {
  client_type_id: string;
  name: string;
}

export interface UpdateRoleRequest {
  client_type_id: string;
  id: string;
  name: string;
}

// Response types
export interface GetRolesResponse {
  data: string;
  error: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}

export interface GetRoleResponse {
  client_type_id: string;
  created_at: string;
  id: string;
  name: string;
  updated_at: string;
}

export interface CreateRoleResponse {
  client_type_id: string;
  created_at: string;
  id: string;
  name: string;
  updated_at: string;
}

export interface UpdateRoleResponse {
  client_type_id: string;
  created_at: string;
  id: string;
  name: string;
  updated_at: string;
}
