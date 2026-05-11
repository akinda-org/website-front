import { type TabsProps } from "antd";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { useTranslation } from "react-i18next";
import { RecommendCard } from "./components/RecommendCard";
import { LoadingSpinner } from "../../../../../router/router";
import { lazyWithRetry } from "../../../../../utils/lazyWithRetry";
import EarningsTab, { type EarningsSubView } from "./components/EarningsTab";
import RatingTab, { type RatingSubView } from "./components/RatingTab";

const Tabs = lazyWithRetry(() => import("./components/Tabs"));
const Summary = lazyWithRetry(() => import("./components/Summary"));
const Financials = lazyWithRetry(() => import("./components/Financials"));
const ShariahReport = lazyWithRetry(() => import("./components/ShariahReport"));
const Ranking = lazyWithRetry(() => import("./components/Ranking"));
const Swot = lazyWithRetry(() => import("./components/Swot"));
const Ownership = lazyWithRetry(() => import("./components/Ownership"));
const Peers = lazyWithRetry(() => import("./components/Peers"));

export default function TopHalalStockInfo() {
  const { t } = useTranslation();
  const { symbol } = useParams<{ symbol: string }>();
  const queryClient = useQueryClient();
  const prevSymbolRef = useRef<string | undefined>(symbol);

  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: "1",
    parse: (value) => value || "1",
    serialize: (value) => value,
  });

  const [ratingView, setRatingView] = useQueryState("ratingView", {
    defaultValue: "forecast",
    parse: (value) => (value === "valuation" ? "valuation" : "forecast"),
    serialize: (value) => value,
  });

  const [earningsView, setEarningsView] = useQueryState("earningsView", {
    defaultValue: "earnings",
    parse: (value) => (value === "dividends" ? "dividends" : "earnings"),
    serialize: (value) => value,
  });

  const legacyTabMigrated = useRef(false);

  useLayoutEffect(() => {
    if (legacyTabMigrated.current || typeof window === "undefined") return;
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (!tab) {
      legacyTabMigrated.current = true;
      return;
    }
    if (["5", "6", "7", "8", "9", "10"].includes(tab)) {
      legacyTabMigrated.current = true;
      void setActiveTab(String(Number(tab) - 1));
    }
  }, [setActiveTab, setRatingView]);

  useEffect(() => {
    if (prevSymbolRef.current !== symbol && prevSymbolRef.current) {
      const oldSymbol = prevSymbolRef.current;
      queryClient.cancelQueries({
        predicate: (query) =>
          Array.isArray(query.queryKey) &&
          query.queryKey.some((k) => k === oldSymbol),
      });
    }
    prevSymbolRef.current = symbol;
  }, [symbol, queryClient]);

  const onChange = useCallback(
    (key: string) => {
      setActiveTab(key);
    },
    [setActiveTab],
  );

  const items: TabsProps["items"] = useMemo(
    () => [
      {
        key: "1",
        label: t("pages.stock.tabs.summary"),
        children: (
          <Suspense fallback={<LoadingSpinner />}>
            <Summary />
          </Suspense>
        ),
      },
      {
        key: "2",
        label: t("pages.stock.tabs.rating"),
        children: (
          <Suspense fallback={<LoadingSpinner />}>
            <RatingTab
              ratingView={ratingView as RatingSubView}
              onRatingViewChange={(v: RatingSubView) => void setRatingView(v)}
            />
          </Suspense>
        ),
      },
      {
        key: "3",
        label: t("pages.stock.tabs.financials"),
        children: (
          <Suspense fallback={<LoadingSpinner />}>
            <Financials />
          </Suspense>
        ),
      },
      {
        key: "4",
        label: t("pages.stock.tabs.shariahReport"),
        children: (
          <Suspense fallback={<LoadingSpinner />}>
            <ShariahReport />
          </Suspense>
        ),
      },
      {
        key: "5",
        label: t("pages.stock.tabs.ranking"),
        children: (
          <Suspense fallback={<LoadingSpinner />}>
            <Ranking />
          </Suspense>
        ),
      },
      {
        key: "6",
        label: t("pages.stock.tabs.swot"),
        children: (
          <Suspense fallback={<LoadingSpinner />}>
            <Swot />
          </Suspense>
        ),
      },
      {
        key: "7",
        label: t("pages.stock.tabs.ownership"),
        children: (
          <Suspense fallback={<LoadingSpinner />}>
            <Ownership />
          </Suspense>
        ),
      },
      {
        key: "8",
        label: t("pages.stock.tabs.earnings"),
        children: (
          <Suspense fallback={<LoadingSpinner />}>
            <EarningsTab
              earningsView={earningsView as EarningsSubView}
              onEarningsViewChange={(v: EarningsSubView) =>
                void setEarningsView(v)
              }
            />
          </Suspense>
        ),
      },
      {
        key: "9",
        label: t("pages.stock.tabs.peers"),
        children: (
          <Suspense fallback={<LoadingSpinner />}>
            <Peers />
          </Suspense>
        ),
      },
    ],
    [t, ratingView, setRatingView, earningsView, setEarningsView],
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
      <Suspense fallback={<LoadingSpinner />}>
        <RecommendCard />
      </Suspense>
      <Suspense fallback={<LoadingSpinner />}>
        <Tabs
          activeKey={activeTab}
          items={items}
          onChange={onChange}
          destroyOnHidden
          skeletonCount={9}
        />
      </Suspense>
    </div>
  );
}
