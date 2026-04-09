import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import { getCards, createCard, updateCard, deleteCard } from "./card.api";
import type { CreateCardRequest, UpdateCardRequest, Card } from "./card.type";

// Query keys
export const cardKeys = {
  all: ["cards"] as const,
  lists: () => [...cardKeys.all, "list"] as const,
  list: () => [...cardKeys.lists()] as const,
};

// Get cards query
export const useCards = () => {
  return useQuery({
    queryKey: cardKeys.list(),
    queryFn: async () => {
      const response = await getCards();
      return response.data.cards;
    },
  });
};

// Create card mutation
export const useCreateCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCardRequest) => createCard(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      message.success("Card added successfully");
      return response;
    },
    onError: (error: any) => {
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to add card"
      );
    },
  });
};

// Update card mutation
export const useUpdateCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCardRequest }) =>
      updateCard(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      message.success("Card updated successfully");
    },
    onError: (error: any) => {
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update card"
      );
    },
  });
};

// Delete card mutation
export const useDeleteCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCard(id),
    onSuccess: (_, deletedId) => {
      // Optimistically update the cache by removing the deleted card
      queryClient.setQueriesData(
        { queryKey: cardKeys.list() },
        (oldData: Card[] | undefined) => {
          if (!oldData) return oldData;
          return oldData.filter((card) => card.id !== deletedId);
        }
      );

      // Invalidate all card queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: cardKeys.all });
      message.success("Card deleted successfully");
    },
    onError: (error: any) => {
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete card"
      );
    },
  });
};


