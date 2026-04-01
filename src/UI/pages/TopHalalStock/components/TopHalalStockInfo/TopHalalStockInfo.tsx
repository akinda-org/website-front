import { type TabsProps } from "antd";
import { Suspense, useCallback, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { RecommendCard } from "./components/RecommendCard";
import { LoadingSpinner } from "../../../../../router/router";
import { lazyWithRetry } from "../../../../../utils/lazyWithRetry";

const Tabs = lazyWithRetry(() => import("./components/Tabs"));
const Summary = lazyWithRetry(() => import("./components/Summary"));
const Ratings = lazyWithRetry(() => import("./components/Ratings"));
const Financials = lazyWithRetry(() => import("./components/Financials"));
const Valuation = lazyWithRetry(() => import("./components/Valuation"));
const Ranking = lazyWithRetry(() => import("./components/Ranking"));
const Swot = lazyWithRetry(() => import("./components/Swot"));
const Ownership = lazyWithRetry(() => import("./components/Ownership"));
const Earnings = lazyWithRetry(() => import("./components/Earnings"));
const Dividends = lazyWithRetry(() => import("./components/Dividends"));
const Peers = lazyWithRetry(() => import("./components/Peers"));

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

export default function TopHalalStockInfo() {
  const { symbol } = useParams<{ symbol: string }>();
  const queryClient = useQueryClient();
  const prevSymbolRef = useRef<string | undefined>(symbol);

  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: "1",
    parse: (value) => value || "1",
    serialize: (value) => value,
  });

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

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
      <Suspense fallback={<LoadingSpinner />}>
        <RecommendCard />
      </Suspense>
      <Suspense fallback={<LoadingSpinner />}>
        <Tabs
          activeKey={activeTab}
          items={baseItems}
          onChange={onChange}
          destroyOnHidden
        />
      </Suspense>
    </div>
  );
}
