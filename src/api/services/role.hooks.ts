import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
} from "./role.api";
import type {
  GetRolesQuery,
  CreateRoleRequest,
  UpdateRoleRequest,
} from "./role.type";

// Query keys
export const roleKeys = {
  all: ["roles"] as const,
  lists: () => [...roleKeys.all, "list"] as const,
  list: (query: GetRolesQuery) => [...roleKeys.lists(), query] as const,
  details: () => [...roleKeys.all, "detail"] as const,
  detail: (id: string) => [...roleKeys.details(), id] as const,
};

// Get roles list query
export const useRoles = (query: GetRolesQuery = {}) => {
  return useQuery({
    queryKey: roleKeys.list(query),
    queryFn: () => getRoles(query),
  });
};

// Get role by ID query
export const useRole = (id: string) => {
  return useQuery({
    queryKey: roleKeys.detail(id),
    queryFn: () => getRoleById(id),
    enabled: !!id,
  });
};

// Create role mutation
export const useCreateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRoleRequest) => createRole(data),
    onSuccess: () => {
      // Invalidate roles list queries
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
    },
    onError: (error) => {
      console.error("Create role failed:", error);
    },
  });
};

// Update role mutation
export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Omit<UpdateRoleRequest, "id">;
    }) => updateRole(id, data),
    onSuccess: (updatedRole, { id }) => {
      // Update the specific role in cache
      queryClient.setQueryData(roleKeys.detail(id), updatedRole);

      // Update roles list cache if it exists
      queryClient.setQueriesData(
        { queryKey: roleKeys.lists() },
        (oldData: any) => {
          if (!oldData?.data) return oldData;

          return {
            ...oldData,
            data: oldData.data.map((role: any) =>
              role.id === id ? updatedRole : role
            ),
          };
        }
      );

      // Invalidate roles list queries
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
    },
    onError: (error) => {
      console.error("Update role failed:", error);
    },
  });
};

// Delete role mutation
export const useDeleteRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: (_, deletedId) => {
      // Remove the role from cache
      queryClient.removeQueries({ queryKey: roleKeys.detail(deletedId) });

      // Update roles list cache if it exists
      queryClient.setQueriesData(
        { queryKey: roleKeys.lists() },
        (oldData: any) => {
          if (!oldData?.data) return oldData;

          return {
            ...oldData,
            data: oldData.data.filter((role: any) => role.id !== deletedId),
            pagination: {
              ...oldData.pagination,
              total: oldData.pagination.total - 1,
            },
          };
        }
      );

      // Invalidate roles list queries
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
    },
    onError: (error) => {
      console.error("Delete role failed:", error);
    },
  });
};
