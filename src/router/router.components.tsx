import { Spin } from "antd";
import { lazy, Suspense } from "react";
import { Navigate } from "react-router-dom";

import { useIsMobile } from "../hooks/useIsMobile";
import { Paths } from "./paths";

const AkindaAi = lazy(() => import("../UI/pages/AkindaAi"));
const Backtesting = lazy(() => import("../UI/pages/Backtesting"));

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

/** Renders Akinda AI on desktop; redirects to home on mobile. */
export const AkindaAiRoute = () => {
  const isMobile = useIsMobile();
  if (isMobile) return <Navigate to={Paths.HOME} replace />;
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <AkindaAi />
    </Suspense>
  );
};

/** Renders portfolio backtesting iframe on desktop; redirects to home on mobile. */
export const BacktestingRoute = () => {
  const isMobile = useIsMobile();
  if (isMobile) return <Navigate to={Paths.HOME} replace />;
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Backtesting />
    </Suspense>
  );
};

// Dashboard and other placeholder components
export const Profile = () => <>it is empty</>;
export const WebsiteAnalytics = () => <>it is empty</>;
export const StockReport = () => <>it is empty</>;
export const SupportTickets = () => <>it is empty</>;

