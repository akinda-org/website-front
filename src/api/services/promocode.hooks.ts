import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getPromocodes,
  getPromocodeById,
  createPromocode,
  updatePromocode,
  deletePromocode,
  getPromocodeUsages,
  validatePromocode,
} from "./promocode.api";
import type {
  GetPromocodesQuery,
  CreatePromocodeRequest,
  UpdatePromocodeRequest,
  GetPromocodesUsagesQuery,
  ValidatePromocodeRequest,
} from "./promocode.type";

export const promocodeKeys = {
  all: ["promocodes"] as const,
  lists: () => [...promocodeKeys.all, "list"] as const,
  list: (query: GetPromocodesQuery) =>
    [...promocodeKeys.lists(), query] as const,
  details: () => [...promocodeKeys.all, "detail"] as const,
  detail: (id: string) => [...promocodeKeys.details(), id] as const,
};

export const usePromocodes = (query: GetPromocodesQuery = {}) => {
  return useQuery({
    queryKey: promocodeKeys.list(query),
    queryFn: () => getPromocodes(query),
  });
};

export const usePromocode = (id: string) => {
  return useQuery({
    queryKey: promocodeKeys.detail(id),
    queryFn: () => getPromocodeById(id),
    enabled: !!id,
  });
};

export const useCreatePromocode = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePromocodeRequest) => createPromocode(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promocodeKeys.lists() });
    },
  });
};

export const useUpdatePromocode = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePromocodeRequest }) =>
      updatePromocode({ id, data }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: promocodeKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: promocodeKeys.lists() });
    },
  });
};

export const useDeletePromocode = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePromocode(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promocodeKeys.lists() });
    },
  });
};

export const useValidatePromocode = () => {
  return useMutation({
    mutationFn: (data: ValidatePromocodeRequest) => validatePromocode(data),
  });
};

export const usePromocodeUsages = (
  id: string,
  query: GetPromocodesUsagesQuery = {}
) => {
  return useQuery({
    queryKey: [...promocodeKeys.detail(id), "usages", query],
    queryFn: () => getPromocodeUsages(id, query),
    enabled: !!id,
  });
};
