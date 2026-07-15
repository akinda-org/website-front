import { Spin } from "antd";
import { lazy, Suspense } from "react";

const AkindaAi = lazy(() => import("../UI/pages/AkindaAi"));
const Backtesting = lazy(() => import("../UI/pages/Backtesting"));
const Games = lazy(() => import("../UI/pages/Games"));

export const LoadingSpinner = () => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "300px",
    }}
  >
    <Spin size="large">
      <div style={{ width: 0, height: 0 }} /> {/* чтобы tip отобразился */}
    </Spin>
  </div>
);

/** Akinda AI (embedded app) — same route on all viewports. */
export const AkindaAiRoute = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <AkindaAi />
  </Suspense>
);

/** Portfolio backtesting (embedded app) — same route on all viewports. */
export const BacktestingRoute = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <Backtesting />
  </Suspense>
);

/** Daily games (embedded app) — same route on all viewports. */
export const GamesRoute = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <Games />
  </Suspense>
);

// Dashboard and other placeholder components
export const Profile = () => <>it is empty</>;
export const WebsiteAnalytics = () => <>it is empty</>;
export const StockReport = () => <>it is empty</>;
export const SupportTickets = () => <>it is empty</>;

