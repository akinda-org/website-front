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

export interface UserDetails {
  client_type: ClientType;
  role: Role;
  user: User;
}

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

export interface CreateUserRequest {
  bio?: string;
  birth_date?: string;
  client_type_id: string;
  company?: string;
  email: string;
  first_name: string;
  gender?: "male" | "female";
  image?: string;
  last_name?: string;
  linkedin?: string;
  note?: string;
  password: string;
  phone?: string;
  pinfl?: string;
  role_id: string;
  surname?: string;
  tags?: string[];
  twitter?: string;
  website?: string;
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
