import { type TabsProps } from "antd";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useParams } from "react-router-dom";
import { useQueryState } from "nuqs";
import { RecommendCard } from "./components/RecommendCard";
import { LoadingSpinner } from "../../../../../router/router";
import { useTrackTabAccess } from "../../../../../api/services/tabs.hooks";
import type { TabType } from "../../../../../api/services/tabs.type";
import { setTabAccessToken } from "../../../../../api/auth/tabAccessTokenStore";
import { is402Error } from "../../../../../api/utils/error.utils";
import { LockDisplay } from "../../../../components/LockDisplay/LockDisplay";

const Tabs = lazy(() => import("./components/Tabs"));
const Summary = lazy(() => import("./components/Summary"));
const Ratings = lazy(() => import("./components/Ratings"));
const Financials = lazy(() => import("./components/Financials"));
const Valuation = lazy(() => import("./components/Valuation"));
const Ranking = lazy(() => import("./components/Ranking"));
const Swot = lazy(() => import("./components/Swot"));
const Ownership = lazy(() => import("./components/Ownership"));
const Earnings = lazy(() => import("./components/Earnings"));
const Dividends = lazy(() => import("./components/Dividends"));
const Peers = lazy(() => import("./components/Peers"));

const baseItems: TabsProps["items"] = [
  {
    key: "1",
    label: "Summary",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Summary />
      </Suspense>
    ),
  },
  {
    key: "2",
    label: "Ratings",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Ratings />
      </Suspense>
    ),
  },
  {
    key: "3",
    label: "Financials",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Financials />
      </Suspense>
    ),
  },
  {
    key: "4",
    label: "Valuation",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Valuation />
      </Suspense>
    ),
  },
  {
    key: "5",
    label: "Ranking",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Ranking />
      </Suspense>
    ),
  },
  {
    key: "6",
    label: "SWOT",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Swot />
      </Suspense>
    ),
  },
  {
    key: "7",
    label: "Ownership",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Ownership />
      </Suspense>
    ),
  },
  {
    key: "8",
    label: "Earnings",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Earnings />
      </Suspense>
    ),
  },
  {
    key: "9",
    label: "Dividends",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Dividends />
      </Suspense>
    ),
  },
  {
    key: "10",
    label: "Peers",
    children: (
      <Suspense fallback={<LoadingSpinner />}>
        <Peers />
      </Suspense>
    ),
  },
];

const TAB_KEY_TO_TYPE: Record<string, TabType> = {
  "1": "summary",
  "2": "analytic_rating",
  "3": "financials",
  "4": "valuation",
  "5": "akinda_ranking",
  "6": "swot_analyses",
  "7": "ownership",
  "8": "earnings",
  "9": "dividends",
  "10": "peers",
};

export default function TopHalalStockInfo() {
  const { symbol = "" } = useParams<{ symbol: string }>();
  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: "1",
    parse: (value) => value || "1",
    serialize: (value) => value,
  });
  const { mutateAsync: trackTabAccess } = useTrackTabAccess();
  const [showLockDisplay, setShowLockDisplay] = useState(false);
  const [tokenReady, setTokenReady] = useState(false);

  const onChange = useCallback(
    (key: string) => {
      setActiveTab(key);
    },
    [setActiveTab],
  );

  useEffect(() => {
    setTokenReady(false);
  }, [activeTab, symbol]);

  useEffect(() => {
    const tabType = TAB_KEY_TO_TYPE[activeTab];
    if (tabType && symbol) {
      console.debug("[TabAccess] trackTabAccess called", { tabType, symbol });
      trackTabAccess({ tabType, symbol })
        .then((response) => {
          if (response?.data?.token) {
            setTabAccessToken(response.data.token);
            setTokenReady(true);
            console.debug("[TabAccess] Token received", { remaining: response.data.remaining });
          } else {
            setTokenReady(true);
            console.debug("[TabAccess] No token in response", response);
          }
        })
        .catch((error) => {
          console.debug("[TabAccess] trackTabAccess failed", error?.response?.status, error?.message);
          setTokenReady(true);
          if (is402Error(error)) {
            setShowLockDisplay(true);
          }
        });
    } else {
      setTokenReady(true);
    }
  }, [activeTab, symbol, trackTabAccess]);

  useEffect(() => {
    setShowLockDisplay(false);
    return () => {
      console.debug("[TabAccess] Cleanup: clearing token (symbol changed or unmount)");
      setTabAccessToken(null);
    };
  }, [symbol]);

  const items = useMemo(() => {
    if (!tokenReady) {
      return baseItems?.map((item) =>
        item?.key === activeTab
          ? { ...item, children: <LoadingSpinner /> }
          : item,
      ) ?? [];
    }
    if (showLockDisplay) {
      return (
        baseItems?.map((item) =>
          item?.key === activeTab
            ? { ...item, children: <LockDisplay status={402} height="400px" /> }
            : item,
        ) ?? []
      );
    }
    return baseItems;
  }, [activeTab, showLockDisplay, tokenReady]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
      <Suspense fallback={<LoadingSpinner />}>
        <RecommendCard />
      </Suspense>
      <Suspense fallback={<LoadingSpinner />}>
        <Tabs activeKey={activeTab} items={items} onChange={onChange} />
      </Suspense>
    </div>
  );
}
