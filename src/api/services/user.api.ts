import api from "../auth/api";
import type {
  GetUsersQuery,
  GetUsersResponse,
  CreateUserRequest,
  CreateUserResponse,
  UpdateUserRequest,
  UpdateUserResponse,
  GetUserDetailsResponse,
  ChangePasswordRequest,
  ChangePasswordResponse,
  UpdateUserPasswordRequest,
  UpdateUserPasswordResponse,
  GetStaffQuery,
  GetStaffResponse,
} from "./user.type";

// Get users list with pagination and filters
export const getUsers = async (
  query: GetUsersQuery = {}
): Promise<GetUsersResponse> => {
  const response = await api.get<GetUsersResponse>("/users", { params: query });
  return response.data;
};

// Get single user by ID
export const getUserById = async (
  id: string
): Promise<GetUserDetailsResponse> => {
  const response = await api.get<GetUserDetailsResponse>(`/users/${id}`);
  return response.data;
};

// Get current user details
export const getUserDetails = async (): Promise<GetUserDetailsResponse> => {
  const response = await api.get<GetUserDetailsResponse>("/users/details");
  return response.data;
};

// Create new user
export const createUser = async (
  data: CreateUserRequest
): Promise<CreateUserResponse> => {
  const response = await api.post<CreateUserResponse>("/users", data);
  return response.data;
};

// Update user by ID
export const updateUser = async (
  id: string,
  data: Omit<UpdateUserRequest, "id">
): Promise<UpdateUserResponse> => {
  const response = await api.put<UpdateUserResponse>(`/users/${id}`, data);
  return response.data;
};

// Delete user by ID
export const deleteUser = async (id: string): Promise<void> => {
  await api.delete(`/users/${id}`);
};

// Change password
export const changePassword = async (
  data: ChangePasswordRequest
): Promise<ChangePasswordResponse> => {
  const response = await api.post<ChangePasswordResponse>(
    "/auth/reset-password",
    data
  );
  return response.data;
};

// Update user password (admin function)
export const updateUserPassword = async (
  data: UpdateUserPasswordRequest
): Promise<UpdateUserPasswordResponse> => {
  const response = await api.post<UpdateUserPasswordResponse>(
    "/auth/update-user-password",
    data
  );
  return response.data;
};

// Get staff list with pagination and filters
export const getStaff = async (
  query: GetStaffQuery = {}
): Promise<GetStaffResponse> => {
  const response = await api.get<GetStaffResponse>("/users/staff", {
    params: query,
  });
  return response.data;
};
