import {
  useEffect,
  useState,
  useCallback,
  createContext,
  useContext,
} from "react";
import { useParams } from "react-router-dom";
import { useTrackTabAccess } from "../api/services/tabs.hooks";
import type { TabType } from "../api/services/tabs.type";
import {
  setTabAccessToken,
  setTabTokenEnabled,
} from "../api/auth/tabAccessTokenStore";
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
 * Calls trackTabAccess on mount, sets token in store, clears on unmount.
 * Returns tokenReady and showLockDisplay for controlling data fetches and UI.
 */
export const useTabAccess = ({ tabType }: UseTabAccessOptions) => {
  const { symbol = "" } = useParams<{ symbol: string }>();
  const { mutateAsync: trackTabAccess } = useTrackTabAccess();
  const [tokenReady, setTokenReady] = useState(false);
  const [showLockDisplay, setShowLockDisplay] = useState(false);

  const fetchToken = useCallback(() => {
    if (!symbol) {
      setTokenReady(true);
      return;
    }
    setTokenReady(false);
    setShowLockDisplay(false);

    trackTabAccess({ tabType, symbol })
      .then((response) => {
        if (response?.data?.token) {
          setTabAccessToken(response.data.token);
          setTabTokenEnabled(true);
          setTokenReady(true);
        } else {
          setTokenReady(true);
        }
      })
      .catch((error) => {
        setTokenReady(true);
        if (is402Error(error)) {
          setShowLockDisplay(true);
        }
      });
  }, [tabType, symbol, trackTabAccess]);

  useEffect(() => {
    fetchToken();
    return () => {
      setTabAccessToken(null);
      setTabTokenEnabled(false);
    };
  }, [fetchToken]);

  return {
    tokenReady,
    showLockDisplay,
    contextValue: { tokenReady, showLockDisplay } as TabAccessContextValue,
  };
};

export const TabAccessProvider = TabAccessContext.Provider;
