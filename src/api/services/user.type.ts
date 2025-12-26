// Types for User API

export interface User {
  bio: string;
  birth_date: string;
  client_type_id: string;
  company: string;
  created_at: string;
  email: string;
  email_verified: boolean;
  failed_login_attempts: number;
  first_name: string;
  gender: string;
  id: string;
  image: string;
  is_active: boolean;
  last_login: string;
  last_name: string;
  linkedin: string;
  locked_until: string;
  login: string;
  note: string;
  password_changed_at: string;
  phone: string;
  phone_verified: boolean;
  pinfl: string;
  role_id: string;
  surname: string;
  tags: string[];
  twitter: string;
  two_factor_enabled: boolean;
  updated_at: string;
  website: string;
}

export interface ClientType {
  created_at: string;
  id: string;
  name: string;
  updated_at: string;
}

export interface Role {
  client_type_id: string;
  created_at: string;
  id: string;
  name: string;
  updated_at: string;
}

export interface Staff {
  id: string;
  client_type_id: string;
  role_id: string;
  role: Role;
  first_name: string;
  last_name: string;
  surname: string;
  email: string;
  phone: string;
  login: string;
  gender: string;
  image: string;
  bio: string;
  tags: string[] | null;
  phone_verified: boolean;
  is_active: boolean;
  last_login: string;
  password_changed_at: string;
  created_at: string;
  updated_at: string;
}

export type UserDetails = User;

export interface Pagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

// Request types
export interface GetUsersQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
  client_type_id?: string;
  role_id?: string;
}

export interface GetStaffQuery {
  page?: number;
  limit?: number;
  filter?: string;
  field?: string;
  client_type_id?: string;
}

/**
 * Request body for creating a new user.
 */
export interface CreateUserRequest {
  bio: string;
  client_type_id: string;
  email: string;
  first_name: string;
  gender: "male" | "female";
  image: string;
  last_name: string;
  password: string;
  phone: string;
  role_id: string;
  surname: string;
  tags: string[];
}

export interface UpdateUserRequest {
  bio?: string;
  birth_date?: string;
  client_type_id?: string;
  company?: string;
  email?: string;
  email_verified?: boolean;
  first_name?: string;
  gender?: "male" | "female";
  id: string;
  image?: string;
  is_active?: boolean;
  last_name?: string;
  linkedin?: string;
  note?: string;
  phone?: string;
  phone_verified?: boolean;
  pinfl?: string;
  role_id?: string;
  surname?: string;
  tags?: string[];
  twitter?: string;
  two_factor_enabled?: boolean;
  website?: string;
}

// Response types
export interface GetUsersResponse {
  data: User[];
  error: string;
  message: string;
  pagination: Pagination;
  success: boolean;
}

export interface GetStaffResponse {
  success: boolean;
  data: Staff[];
  pagination: Pagination;
}

export interface GetUserDetailsResponse {
  data: UserDetails;
  error: string;
  message: string;
  success: boolean;
}

export interface CreateUserResponse extends User {}

export interface UpdateUserResponse extends User {}

// Password change types
export interface ChangePasswordRequest {
  new_password: string;
  token: string;
}

export interface ChangePasswordResponse {
  message: string;
  success: boolean;
}

// Update user password types (admin function)
export interface UpdateUserPasswordRequest {
  new_password: string;
  user_id: string;
}

export interface UpdateUserPasswordResponse {
  message: string;
  success: boolean;
}
