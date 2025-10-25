import { useQuery } from "@tanstack/react-query";
import { getStockCategories } from "./stock-category.api";

export const useStockCategories = () => {
  return useQuery({
    queryKey: ["stock-categories"],
    queryFn: getStockCategories,
  });
};
