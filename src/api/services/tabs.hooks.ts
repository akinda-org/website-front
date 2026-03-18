import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { setTabToken } from "../auth/tabAccessTokenStore";
import { trackTabAccess } from "./tabs.api";
import type { TabType } from "./tabs.type";
import { useAuth } from "../auth/AuthProvider";

export const tabAccessKeys = {
  all: ["tab-access"] as const,
  detail: (tabType: TabType, symbol: string) =>
    [...tabAccessKeys.all, tabType, symbol] as const,
};

export const useTrackTabAccess = (tabType: TabType, symbol: string) => {
  const { user } = useAuth();

  const query = useQuery({
    queryKey: tabAccessKeys.detail(tabType, symbol),
    queryFn: () => trackTabAccess(tabType, symbol),
    enabled: !!symbol && !!tabType && !!user,
  });

  const { data } = query;

  useEffect(() => {
    if (!data?.success) return;

    const token = (data?.data as Record<string, unknown>)?.token ?? data?.data;
    if (token) {
      setTabToken(String(token));
    }

    return () => {
      setTabToken(null);
    };
  }, [data]);

  return query;
};
