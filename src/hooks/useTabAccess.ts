import { createContext, useContext } from "react";
import { useParams } from "react-router-dom";
import { useTrackTabAccess } from "../api/services/tabs.hooks";
import type { TabType } from "../api/services/tabs.type";
import { is402Error } from "../api/utils/error.utils";

interface TabAccessContextValue {
  tokenReady: boolean;
  showLockDisplay: boolean;
}

const TabAccessContext = createContext<TabAccessContextValue>({
  tokenReady: false,
  showLockDisplay: false,
});

export const useTabAccessContext = () => useContext(TabAccessContext);

interface UseTabAccessOptions {
  tabType: TabType;
}

/**
 * Hook for tab components that require X-Tab-Access-Token.
 * Uses useQuery to fetch tab token, syncs to store automatically.
 * Returns tokenReady and showLockDisplay for controlling data fetches and UI.
 */
export const useTabAccess = ({ tabType }: UseTabAccessOptions) => {
  const { symbol = "" } = useParams<{ symbol: string }>();
  const { data, isLoading, error } = useTrackTabAccess(tabType, symbol);

  const token =
    (data?.data as Record<string, unknown>)?.token ?? data?.data;
  const tokenReady = !!data?.success && !!token;
  const showLockDisplay = error ? is402Error(error) : false;

  return {
    tokenReady: !isLoading && tokenReady,
    showLockDisplay,
    contextValue: {
      tokenReady: !isLoading && tokenReady,
      showLockDisplay,
    } as TabAccessContextValue,
  };
};

export const TabAccessProvider = TabAccessContext.Provider;
