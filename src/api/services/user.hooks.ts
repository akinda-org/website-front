import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getUsers,
  getUserById,
  getUserDetails,
  createUser,
  updateUser,
  deleteUser,
  changePassword,
  updateUserPassword,
  getStaff,
} from "./user.api";
import type {
  GetUsersQuery,
  CreateUserRequest,
  UpdateUserRequest,
  ChangePasswordRequest,
  UpdateUserPasswordRequest,
  GetStaffQuery,
} from "./user.type";
import { useAuth } from "../auth/AuthProvider";

// Query keys
export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (query: GetUsersQuery) => [...userKeys.lists(), query] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  currentUser: () => [...userKeys.all, "current"] as const,
  staff: () => [...userKeys.all, "staff"] as const,
  staffList: (query: GetStaffQuery) => [...userKeys.staff(), query] as const,
};

// Get users list query
export const useUsers = (query: GetUsersQuery = {}) => {
  return useQuery({
    queryKey: userKeys.list(query),
    queryFn: () => getUsers(query),
  });
};

// Get staff list query
export const useStaff = (query: GetStaffQuery = {}) => {
  return useQuery({
    queryKey: userKeys.staffList(query),
    queryFn: () => getStaff(query),
  });
};

// Get user by ID query
export const useUser = (id: string) => {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => getUserById(id),
    enabled: !!id,
    refetchOnMount: true, // Always refetch when component mounts
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });
};

// Get current user details query
export const useCurrentUser = () => {
  return useQuery({
    queryKey: userKeys.currentUser(),
    queryFn: getUserDetails,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Create user mutation
export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserRequest) => createUser(data),
    onSuccess: () => {
      // Invalidate users list queries
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    onError: (error) => {
      console.error("Create user failed:", error);
    },
  });
};

// Update user mutation
export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  const { user: currentUser, refreshUser } = useAuth();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Omit<UpdateUserRequest, "id">;
    }) => updateUser(id, data),
    onSuccess: async (updatedUser, { id }) => {
      // Update the specific user in cache
      queryClient.setQueryData(userKeys.detail(id), { data: updatedUser });

      // Update users list cache if it exists
      queryClient.setQueriesData(
        { queryKey: userKeys.lists() },
        (oldData: any) => {
          if (!oldData?.data) return oldData;

          return {
            ...oldData,
            data: oldData.data.map((user: any) =>
              user.id === id ? updatedUser : user
            ),
          };
        }
      );

      // Invalidate users list queries
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });

      // Invalidate the specific user detail query to ensure fresh data on next visit
      queryClient.invalidateQueries({ queryKey: userKeys.detail(id) });

      // If the updated user is the current logged-in user, refresh auth context
      const currentUserId = currentUser?.id || currentUser?.user?.id;
      if (currentUserId === id && refreshUser) {
        await refreshUser();
      }
    },
    onError: (error) => {
      console.error("Update user failed:", error);
    },
  });
};

// Delete user mutation
export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: (_, deletedId) => {
      // Remove the user from cache
      queryClient.removeQueries({ queryKey: userKeys.detail(deletedId) });

      // Update users list cache if it exists
      queryClient.setQueriesData(
        { queryKey: userKeys.lists() },
        (oldData: any) => {
          if (!oldData?.data) return oldData;

          return {
            ...oldData,
            data: oldData.data.filter((user: any) => user.id !== deletedId),
            pagination: {
              ...oldData.pagination,
              total: oldData.pagination.total - 1,
            },
          };
        }
      );

      // Invalidate users list queries
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    onError: (error) => {
      console.error("Delete user failed:", error);
    },
  });
};

// Change password mutation
export const useChangePassword = () => {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => changePassword(data),
    onError: (error) => {
      console.error("Change password failed:", error);
    },
  });
};

// Update user password mutation (admin function)
export const useUpdateUserPassword = () => {
  return useMutation({
    mutationFn: (data: UpdateUserPasswordRequest) => updateUserPassword(data),
    onError: (error) => {
      console.error("Update user password failed:", error);
    },
  });
};
