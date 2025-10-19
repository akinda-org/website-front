import api from "../auth/api";
import type {
  GetRolesQuery,
  GetRolesResponse,
  GetRoleResponse,
  CreateRoleRequest,
  CreateRoleResponse,
  UpdateRoleRequest,
  UpdateRoleResponse,
} from "./role.type";

// Get roles list with pagination and filters
export const getRoles = async (
  query: GetRolesQuery = {}
): Promise<GetRolesResponse> => {
  const response = await api.get<GetRolesResponse>("/roles", { params: query });
  return response.data;
};

// Get single role by ID
export const getRoleById = async (id: string): Promise<GetRoleResponse> => {
  const response = await api.get<GetRoleResponse>(`/roles/${id}`);
  return response.data;
};

// Create new role
export const createRole = async (
  data: CreateRoleRequest
): Promise<CreateRoleResponse> => {
  const response = await api.post<CreateRoleResponse>("/roles", data);
  return response.data;
};

// Update role by ID
export const updateRole = async (
  id: string,
  data: Omit<UpdateRoleRequest, "id">
): Promise<UpdateRoleResponse> => {
  const response = await api.put<UpdateRoleResponse>(`/roles/${id}`, data);
  return response.data;
};

// Delete role by ID
export const deleteRole = async (id: string): Promise<void> => {
  await api.delete(`/roles/${id}`);
};
