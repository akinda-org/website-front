import { type TabsProps } from "antd";
import { Suspense } from "react";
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

const items: TabsProps["items"] = [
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
  const [activeTab, setActiveTab] = useQueryState("tab", {
    defaultValue: "1",
    parse: (value) => value || "1",
    serialize: (value) => value,
  });

  const onChange = (key: string) => {
    setActiveTab(key);
  };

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
