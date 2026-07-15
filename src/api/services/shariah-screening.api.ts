import api from "../auth/api";
import type { ShariahScreeningResponse } from "./shariah-screening.type";
import { normalizeShariahScreeningResponse } from "./shariah-screening.normalize";

export const getShariahScreening = async (
  ticker: string,
): Promise<ShariahScreeningResponse> => {
  const normalized = ticker.trim().toLowerCase();
  const response = await api.get<unknown>(
    `/stock-analyses/shariah-screening/${encodeURIComponent(normalized)}`,
  );
  return normalizeShariahScreeningResponse(response.data);
};
