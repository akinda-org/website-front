import { useLayoutEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useTrackTabAccess } from "../../../../../../../api/services/tabs.hooks";
import { is402Error } from "../../../../../../../api/utils/error.utils";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";
import { AkindaRankingScore } from "../Ranking/components/AkindaRankingScore";
import { CompanyProfile } from "./component/CompanyProfile";
import { KeyStatsTable } from "./component/KeyStatsTable";
import { SwotAnalyzTable } from "./component/SwotAnalyzTable";
import TradingViewWidget from "./component/TradingViewWidget";
import styles from "./index.module.css";

export default function Summary() {
  const { symbol = "AAPL" } = useParams<{ symbol: string }>();
  const tabType = "summary";
  const { data, isLoading, error } = useTrackTabAccess(tabType, symbol);

  const token = (data?.data as Record<string, unknown>)?.token ?? data?.data;
  const showLockDisplay = error ? is402Error(error) : false;
  const tabAccessToken = typeof token === "string" ? token : undefined;

  const rankingWrapRef = useRef<HTMLDivElement>(null);
  const [chartHeightPx, setChartHeightPx] = useState<number>();

  useLayoutEffect(() => {
    if (isLoading || showLockDisplay) return;
    const el = rankingWrapRef.current;
    if (!el) return;

    const measure = () => {
      const h = el.getBoundingClientRect().height;
      if (h > 0) setChartHeightPx(Math.round(h));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    let alive = true;
    const outerRaf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (alive) measure();
      });
    });
    return () => {
      alive = false;
      cancelAnimationFrame(outerRaf);
      ro.disconnect();
    };
  }, [isLoading, showLockDisplay, symbol, tabAccessToken]);

  if (showLockDisplay) {
    return <LockDisplay status={402} height="400px" />;
  }

  if (isLoading) {
    return (
      <div className={styles.contentWrapper} style={{ minHeight: "400px" }}>
        <div
          style={{ display: "flex", justifyContent: "center", padding: "40px" }}
        >
          Loading...
        </div>
      </div>
    );
  }

  const chartColumnStyle =
    chartHeightPx != null && chartHeightPx > 0
      ? { height: chartHeightPx, minHeight: chartHeightPx }
      : { minHeight: 380 };

  return (
    <div className={styles.contentWrapper}>
      <div className={styles.chartRankingRow}>
        <div className={styles.chartColumn} style={chartColumnStyle}>
          <div className={styles.chartFill}>
            <TradingViewWidget symbol={symbol} />
          </div>
        </div>
        <div ref={rankingWrapRef} className={styles.rankingColumn}>
          <AkindaRankingScore tabAccessToken={tabAccessToken} />
        </div>
      </div>
      <div className={styles.rankingContainer}>{/* <AmazonCharts /> */}</div>
      <div className={styles.separateTwoContainer}>
        <KeyStatsTable tabAccessToken={tabAccessToken} />
        <SwotAnalyzTable tabAccessToken={tabAccessToken} />
      </div>
      {/* <div className={styles.separateTwoContainer}>
        <AmznAnalisys />
        <AmznNews />
      </div> */}
      {/* <div className={styles.separateTwoContainer}> */}
      <CompanyProfile tabAccessToken={tabAccessToken} />
      {/* <Fillings /> */}
      {/* </div> */}
    </div>
  );
}
