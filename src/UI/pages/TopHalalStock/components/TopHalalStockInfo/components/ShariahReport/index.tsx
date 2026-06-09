import {
  BankOutlined,
  DollarOutlined,
  DownOutlined,
  PercentageOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { Collapse, Segmented, Spin } from "antd";
import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Color } from "../../../../../../../assets/colors";
import { enrichShariahScreeningWithMarketCap } from "../../../../../../../api/services/shariah-screening.normalize";
import { useFinancialAnalytics } from "../../../../../../../api/services/financial-integration.hooks";
import { useShariahScreening } from "../../../../../../../api/services/shariah-screening.hooks";
import type { ShariahScreeningResponse } from "../../../../../../../api/services/shariah-screening.type";
import { HalalRatingSection } from "./HalalRatingSection";
import { ShariahReportFaq } from "./ShariahReportFaq";
import styles from "./shariahReport.module.css";
import {
  deriveMarketCap,
  formatCompactUsd,
  formatLastScanned,
  formatPercent,
  formatRatioFormula,
  getBusinessActivityPass,
  getDebtRatioPass,
  getLiquidityRatioPass,
  getNotHalalBusinessActivityDollar,
  getNotHalalBusinessActivityPercent,
  getTotalRevenueDollar,
  isFinancialRatioCompliant,
  parseRevenueSource,
  type RevenueSourceLine,
  type ScreeningMetricId,
} from "./shariahReportUtils";

const P = "pages.topHalal.info.shariahReport.";

const GAUGE_COLORS = {
  compliant: Color.success[300],
  nonCompliant: Color.error[300],
};

const DONUT_COLORS = {
  halal: "#079455",
  doubtful: "#f79009",
  notHalal: "#f04438",
};

function SemicircleGauge({
  percent,
  isCompliant,
}: {
  percent: number;
  isCompliant: boolean;
}) {
  const v = Math.max(0, Math.min(100, percent));
  const data = [
    { name: "c", value: 30, fill: GAUGE_COLORS.compliant },
    { name: "n", value: 70, fill: GAUGE_COLORS.nonCompliant },
  ];

  return (
    <div className={styles.gaugeWrap}>
      <PieChart width={320} height={200}>
        <Pie
          data={data}
          dataKey="value"
          startAngle={180}
          endAngle={0}
          cx={160}
          cy={155}
          innerRadius={85}
          outerRadius={125}
          stroke="none"
          isAnimationActive={false}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={data[i].fill} />
          ))}
        </Pie>
      </PieChart>
      <div
        className={`${styles.gaugeValue} ${
          isCompliant ? styles.gaugeValueCompliant : styles.gaugeValueNonCompliant
        }`}
      >
        {formatPercent(v)}
      </div>
    </div>
  );
}

function BusinessDonut({
  halal,
  doubtful,
  notHalal,
}: {
  halal: number;
  doubtful: number;
  notHalal: number;
}) {
  const data = [
    { name: "h", value: halal, fill: DONUT_COLORS.halal },
    { name: "d", value: doubtful, fill: DONUT_COLORS.doubtful },
    { name: "n", value: notHalal, fill: DONUT_COLORS.notHalal },
  ];
  return (
    <div style={{ width: 260, height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={100}
            paddingAngle={2}
            stroke="none"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={data[i].fill} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function PassFailBadge({ pass }: { pass: boolean }) {
  const { t } = useTranslation();
  return (
    <span className={pass ? styles.passBadge : styles.failBadge}>
      {t(pass ? `${P}pass` : `${P}fail`)}
    </span>
  );
}

function buildBusinessView(
  data: ShariahScreeningResponse,
  displayMode: "percent" | "currency",
) {
  const totalRevenue = getTotalRevenueDollar(data);
  const notHalalActivityPct = getNotHalalBusinessActivityPercent(data);
  const notHalalActivityDollar = getNotHalalBusinessActivityDollar(data);

  const halalLines = parseRevenueSource(data.halal_revenue_source);
  const doubtfulLines = parseRevenueSource(data.doubtful_revenue_source);
  const notHalalLines = parseRevenueSource(data.non_compliant_revenue_source);

  const formatLegendValue = (
    percent: number,
    dollars: number,
  ): string =>
    displayMode === "percent" ? formatPercent(percent) : formatCompactUsd(dollars);

  return {
    pass: getBusinessActivityPass(data),
    donut:
      displayMode === "percent"
        ? {
            halal: data.compliant_revenue_perc,
            doubtful: data.doubtful_revenue_perc,
            notHalal: data.non_compliant_revenue_perc,
          }
        : {
            halal: data.compliant_revenue_dollar,
            doubtful: data.doubtful_revenue_dollar,
            notHalal: data.non_compliant_revenue_dollar,
          },
    legend: {
      halal: formatLegendValue(
        data.compliant_revenue_perc,
        data.compliant_revenue_dollar,
      ),
      doubtful: formatLegendValue(
        data.doubtful_revenue_perc,
        data.doubtful_revenue_dollar,
      ),
      notHalal: formatLegendValue(
        data.non_compliant_revenue_perc,
        data.non_compliant_revenue_dollar,
      ),
    },
    calculationRows:
      displayMode === "percent"
        ? [
            {
              labelKey: "halalSalesIncome" as const,
              value: formatPercent(data.compliant_revenue_perc),
            },
            {
              labelKey: "doubtfulSalesIncome" as const,
              value: formatPercent(data.doubtful_revenue_perc),
            },
            {
              labelKey: "nonHalalSalesIncome" as const,
              value: formatPercent(data.non_compliant_revenue_perc),
            },
            {
              labelKey: "totalRevenue" as const,
              value: formatPercent(100),
              highlight: true,
            },
          ]
        : [
            {
              labelKey: "halalSalesIncome" as const,
              value: formatCompactUsd(data.compliant_revenue_dollar),
            },
            {
              labelKey: "doubtfulSalesIncome" as const,
              value: formatCompactUsd(data.doubtful_revenue_dollar),
            },
            {
              labelKey: "nonHalalSalesIncome" as const,
              value: formatCompactUsd(data.non_compliant_revenue_dollar),
            },
            {
              labelKey: "totalRevenue" as const,
              value: formatCompactUsd(totalRevenue),
              highlight: true,
            },
          ],
    formulaExample: formatRatioFormula(
      notHalalActivityDollar,
      totalRevenue,
      notHalalActivityPct,
    ),
    grossSalesHalal: {
      headerPct: formatPercent(data.compliant_revenue_perc),
      lines: halalLines,
    },
    doubtfulBlock: {
      headerPct: formatPercent(data.doubtful_revenue_perc),
      lines: doubtfulLines,
    },
    notHalalIncomeBlock: {
      headerPct: formatPercent(data.non_compliant_revenue_perc),
      lines: notHalalLines,
    },
    halalIncomeBlock: {
      headerPct: formatPercent(0),
      lines: [] as RevenueSourceLine[],
    },
  };
}

function buildFinancialView(
  data: ShariahScreeningResponse,
  metric: "interest-securities" | "interest-debt",
  displayMode: "percent" | "currency",
) {
  const isSecurities = metric === "interest-securities";
  const ratioPercent = isSecurities ? data.liquidity_ratio : data.debt_ratio;
  const ratioDollar = isSecurities
    ? data.liquidity_ratio_dollar
    : data.debt_ratio_dollar;
  const marketCap = deriveMarketCap(ratioDollar, ratioPercent);
  const pass = isSecurities ? getLiquidityRatioPass(data) : getDebtRatioPass(data);
  const totalLabelKey = isSecurities
    ? ("totalInterestSecurities" as const)
    : ("totalInterestDebt" as const);

  return {
    pass,
    gaugePercent: ratioPercent,
    isCompliant: isFinancialRatioCompliant(ratioPercent),
    calculationRows:
      displayMode === "percent"
        ? [
            {
              labelKey: totalLabelKey,
              value: formatPercent(ratioPercent),
              highlight: true,
            },
          ]
        : [
            {
              labelKey: totalLabelKey,
              value: formatCompactUsd(ratioDollar),
              highlight: true,
            },
          ],
    formula: {
      line1: isSecurities
        ? "Interest-bearing securities and assets percentage ="
        : "Interest-bearing debt percentage =",
      line2: isSecurities
        ? "( Interest-bearing securities and assets ) / ( Trailing 36-month average market capitalization )"
        : "( Total interest-bearing debt ) / ( Trailing 36-month average market capitalization )",
      example: formatRatioFormula(ratioDollar, marketCap, ratioPercent),
    },
  };
}

export default function ShariahReport() {
  const { t, i18n } = useTranslation();
  const { symbol: symbolParam = "" } = useParams<{ symbol: string }>();
  const ticker = symbolParam.trim();

  const {
    data: rawScreening,
    isLoading,
    isError,
    error,
  } = useShariahScreening(ticker);
  const { data: analyticsResponse } = useFinancialAnalytics(
    { symbol: ticker },
    { enabled: Boolean(ticker) },
  );

  const marketCap = useMemo(() => {
    const cap = analyticsResponse?.data?.companyProfile?.marketCap;
    if (cap === undefined || cap === null || cap === "") return null;
    const parsed = Number.parseFloat(String(cap).replace(/[^0-9.+-]+/g, ""));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [analyticsResponse]);

  const data = useMemo(() => {
    if (!rawScreening) return undefined;
    const enriched = enrichShariahScreeningWithMarketCap(rawScreening, marketCap);
    const companyName = analyticsResponse?.data?.companyProfile?.companyName?.trim();
    if (
      companyName &&
      (!enriched.company_name || enriched.company_name === enriched.ticker)
    ) {
      return { ...enriched, company_name: companyName };
    }
    return enriched;
  }, [rawScreening, marketCap, analyticsResponse]);

  const [metric, setMetric] = useState<ScreeningMetricId>("business-activity");
  const [displayMode, setDisplayMode] = useState<"percent" | "currency">(
    "percent",
  );

  const businessView = useMemo(
    () => (data ? buildBusinessView(data, displayMode) : null),
    [data, displayMode],
  );

  const securitiesView = useMemo(
    () =>
      data ? buildFinancialView(data, "interest-securities", displayMode) : null,
    [data, displayMode],
  );

  const debtView = useMemo(
    () => (data ? buildFinancialView(data, "interest-debt", displayMode) : null),
    [data, displayMode],
  );

  const financialView =
    metric === "interest-securities" ? securitiesView : debtView;

  const descKey = useMemo(() => {
    if (metric === "business-activity") return `${P}businessActivityDesc`;
    if (metric === "interest-securities") return `${P}interestSecuritiesDesc`;
    return `${P}interestDebtDesc`;
  }, [metric]);

  const lastUpdatedText = useMemo(() => {
    const formatted = formatLastScanned(data?.last_scanned, i18n.language);
    if (!formatted) return null;
    return t(`${P}lastUpdated`, { date: formatted });
  }, [data?.last_scanned, i18n.language, t]);

  if (!ticker) {
    return (
      <div className={styles.page}>
        <p className={styles.desc}>{t("pages.topHalal.info.recommendCard.noData")}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={styles.page} style={{ padding: 48, textAlign: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (isError || !data || !businessView || !securitiesView || !debtView) {
    const apiMessage =
      error && "message" in error && typeof error.message === "string"
        ? error.message
        : null;
    return (
      <div className={styles.page}>
        <p className={styles.desc}>
          {t("pages.topHalal.info.recommendCard.failedLoad")}
          {apiMessage ? ` (${apiMessage})` : null}
        </p>
        <ShariahReportFaq screening={rawScreening ?? undefined} />
      </div>
    );
  }

  const activePass =
    metric === "business-activity"
      ? businessView.pass
      : metric === "interest-securities"
        ? securitiesView.pass
        : debtView.pass;

  return (
    <div className={styles.page}>
      <HalalRatingSection rating={data.halal_rating} />

      <div className={styles.screeningGrid}>
        <div>
          <h3 className={styles.sectionLabel}>{t(`${P}businessScreening`)}</h3>
          <button
            type="button"
            className={`${styles.screeningCard} ${metric === "business-activity" ? styles.screeningCardSelected : ""}`}
            onClick={() => setMetric("business-activity")}
          >
            <div className={styles.cardTitle}>
              {t(`${P}businessActivity`)}
            </div>
            <PassFailBadge pass={businessView.pass} />
            <BankOutlined className={styles.cardIcon} />
            {metric === "business-activity" && (
              <span className={styles.caret} />
            )}
          </button>
        </div>

        <div>
          <h3 className={styles.sectionLabel}>{t(`${P}financialScreening`)}</h3>
          <div className={styles.financialCards}>
            <button
              type="button"
              className={`${styles.screeningCard} ${metric === "interest-securities" ? styles.screeningCardSelected : ""}`}
              onClick={() => setMetric("interest-securities")}
            >
              <div className={styles.cardTitle}>
                {t(`${P}interestSecurities`)}
              </div>
              <PassFailBadge pass={securitiesView.pass} />
              {metric === "interest-securities" && (
                <span className={styles.caret} />
              )}
            </button>
            <button
              type="button"
              className={`${styles.screeningCard} ${metric === "interest-debt" ? styles.screeningCardSelected : ""}`}
              onClick={() => setMetric("interest-debt")}
            >
              <div className={styles.cardTitle}>
                {t(`${P}interestDebt`)}
              </div>
              <PassFailBadge pass={debtView.pass} />
              {metric === "interest-debt" && <span className={styles.caret} />}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.detailPanel}>
        <div className={styles.detailHeader}>
          <h2 className={styles.detailTitle}>
            {metric === "business-activity" && t(`${P}businessActivity`)}
            {metric === "interest-securities" && t(`${P}interestSecurities`)}
            {metric === "interest-debt" && t(`${P}interestDebt`)}
          </h2>
          <PassFailBadge pass={activePass} />
        </div>

        {metric === "business-activity" ? (
          <>
            <div className={styles.chartRow}>
              <BusinessDonut
                halal={businessView.donut.halal}
                doubtful={businessView.donut.doubtful}
                notHalal={businessView.donut.notHalal}
              />
              <div className={styles.legendCol}>
                <div className={styles.legendItem}>
                  <span
                    className={styles.legendSwatch}
                    style={{ background: DONUT_COLORS.halal }}
                  />
                  <span>
                    <strong>{t(`${P}halal`)}</strong>: {businessView.legend.halal}
                  </span>
                </div>
                <div className={styles.legendItem}>
                  <span
                    className={styles.legendSwatch}
                    style={{ background: DONUT_COLORS.doubtful }}
                  />
                  <span>
                    <strong>{t(`${P}doubtful`)}</strong>:{" "}
                    {businessView.legend.doubtful}
                  </span>
                </div>
                <div className={styles.legendItem}>
                  <span
                    className={styles.legendSwatch}
                    style={{ background: DONUT_COLORS.notHalal }}
                  />
                  <span>
                    <strong>{t(`${P}notHalal`)}</strong>:{" "}
                    {businessView.legend.notHalal}
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.descBlock}>
              <p className={styles.desc}>
                {t(descKey)
                  .split("**")
                  .map((part, i) =>
                    i % 2 === 1 ? (
                      <strong key={i}>{part}</strong>
                    ) : (
                      <span key={i}>{part}</span>
                    ),
                  )}
              </p>
              {lastUpdatedText ? (
                <p className={styles.lastUpdated}>{lastUpdatedText}</p>
              ) : null}
            </div>
          </>
        ) : (
          financialView && (
            <>
              <div className={styles.chartRow}>
                <SemicircleGauge
                  percent={financialView.gaugePercent}
                  isCompliant={financialView.isCompliant}
                />
                <div className={styles.legendCol}>
                  <div className={styles.legendItem}>
                    <span
                      className={styles.legendSwatch}
                      style={{
                        background: GAUGE_COLORS.compliant,
                        opacity: financialView.isCompliant ? 1 : 0.35,
                      }}
                    />
                    <span>
                      <strong>{t(`${P}compliantLabel`)}</strong> —{" "}
                      {t(`${P}compliantRange`)}
                    </span>
                  </div>
                  <div className={styles.legendItem}>
                    <span
                      className={styles.legendSwatch}
                      style={{
                        background: GAUGE_COLORS.nonCompliant,
                        opacity: financialView.isCompliant ? 0.35 : 1,
                      }}
                    />
                    <span>
                      <strong>{t(`${P}nonCompliantLabel`)}</strong> —{" "}
                      {t(`${P}nonCompliantRange`)}
                    </span>
                  </div>
                </div>
              </div>
              <p className={styles.desc}>
                {t(descKey)
                  .split("**")
                  .map((part, i) =>
                    i % 2 === 1 ? (
                      <strong key={i}>{part}</strong>
                    ) : (
                      <span key={i}>{part}</span>
                    ),
                  )}
              </p>
            </>
          )
        )}

        <div className={styles.toolbar}>
          <Segmented
            value={displayMode}
            aria-label="currency"
            onChange={(v) => setDisplayMode(v as "percent" | "currency")}
            options={[
              {
                label: <PercentageOutlined />,
                value: "percent",
              },
              {
                label: <DollarOutlined />,
                value: "currency",
              },
            ]}
          />
          <span className={styles.currencyPill}>
            <BankOutlined /> {t(`${P}currencyUsd`)}
          </span>
        </div>

        <Collapse
          className={styles.collapse}
          defaultActiveKey={[]}
          expandIconPosition="end"
          expandIcon={({ isActive }) => (
            <span
              className={`${styles.collapseExpandIconWrap} ${isActive ? styles.collapseExpandIconOpen : ""}`}
              aria-hidden
            >
              <DownOutlined className={styles.collapseDownIcon} />
            </span>
          )}
          items={[
            {
              key: "calc",
              label: t(`${P}calculation`),
              children:
                metric === "business-activity" ? (
                  <div className={styles.calcGrid}>
                    <table className={styles.calcTable}>
                      <tbody>
                        {businessView.calculationRows.map((row) => (
                          <tr
                            key={row.labelKey}
                            className={
                              "highlight" in row && row.highlight
                                ? styles.calcRowHighlight
                                : ""
                            }
                          >
                            <td>{t(`${P}${row.labelKey}`)}</td>
                            <td style={{ textAlign: "right" }}>{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className={styles.formulaBox}>
                      <p>{t(`${P}formulaTitle`)}</p>
                      <p>
                        ( {t(`${P}nonHalalSalesIncome`)} +{" "}
                        {t(`${P}doubtfulSalesIncome`)} ) / ({" "}
                        {t(`${P}totalRevenue`)} )
                      </p>
                      <p>
                        <strong>{businessView.formulaExample}</strong>
                      </p>
                    </div>
                  </div>
                ) : (
                  financialView && (
                    <div className={styles.calcGrid}>
                      <table className={styles.calcTable}>
                        <tbody>
                          {financialView.calculationRows.map((row) => (
                            <tr
                              key={row.labelKey}
                              className={
                                "highlight" in row && row.highlight
                                  ? styles.calcRowHighlight
                                  : ""
                              }
                            >
                              <td>{t(`${P}${row.labelKey}`)}</td>
                              <td style={{ textAlign: "right" }}>{row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className={styles.formulaBox}>
                        <p>{financialView.formula.line1}</p>
                        <p>{financialView.formula.line2}</p>
                        <p>
                          <strong>{financialView.formula.example}</strong>
                        </p>
                      </div>
                    </div>
                  )
                ),
            },
            {
              key: "detail",
              label: t(`${P}detailedReport`),
              children:
                metric === "business-activity" ? (
                  <div>
                    {businessView.grossSalesHalal.lines.length > 0 && (
                      <>
                        <p className={styles.groupLabel}>{t(`${P}grossSales`)}</p>
                        <div className={styles.revenueBlock}>
                          <div
                            className={`${styles.revenueHeader} ${styles.revenueHeaderHalal}`}
                          >
                            <span>{t(`${P}halalRevenue`)}</span>
                            <span>{businessView.grossSalesHalal.headerPct}</span>
                          </div>
                          {businessView.grossSalesHalal.lines.map((line) => (
                            <div
                              key={line.name}
                              className={`${styles.revenueRow} ${styles.revenueRowHalal}`}
                            >
                              <span>
                                <PlusOutlined className={styles.plusIcon} />
                                {line.name}
                              </span>
                              <span>{line.pct}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {businessView.doubtfulBlock.lines.length > 0 && (
                      <div className={styles.revenueBlock}>
                        <div
                          className={`${styles.revenueHeader} ${styles.revenueHeaderDoubtful}`}
                        >
                          <span>{t(`${P}doubtfulRevenue`)}</span>
                          <span>{businessView.doubtfulBlock.headerPct}</span>
                        </div>
                        {businessView.doubtfulBlock.lines.map((line) => (
                          <div
                            key={line.name}
                            className={`${styles.revenueRow} ${styles.revenueRowDoubtful}`}
                          >
                            <span>
                              <PlusOutlined className={styles.plusIcon} />
                              {line.name}
                            </span>
                            <span>{line.pct}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {businessView.halalIncomeBlock.lines.length > 0 && (
                      <>
                        <p className={styles.groupLabel}>{t(`${P}otherIncome`)}</p>
                        <div className={styles.revenueBlock}>
                          <div
                            className={`${styles.revenueHeader} ${styles.revenueHeaderHalal}`}
                          >
                            <span>{t(`${P}halalIncome`)}</span>
                            <span>{businessView.halalIncomeBlock.headerPct}</span>
                          </div>
                          {businessView.halalIncomeBlock.lines.map((line) => (
                            <div
                              key={line.name}
                              className={`${styles.revenueRow} ${styles.revenueRowHalal}`}
                            >
                              <span>
                                <PlusOutlined className={styles.plusIcon} />
                                {line.name}
                              </span>
                              <span>{line.pct}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {businessView.notHalalIncomeBlock.lines.length > 0 && (
                      <div className={styles.revenueBlock}>
                        <div
                          className={`${styles.revenueHeader} ${styles.revenueHeaderNotHalal}`}
                        >
                          <span>{t(`${P}notHalalIncome`)}</span>
                          <span>{businessView.notHalalIncomeBlock.headerPct}</span>
                        </div>
                        {businessView.notHalalIncomeBlock.lines.map((line) => (
                          <div
                            key={line.name}
                            className={`${styles.revenueRow} ${styles.revenueRowNotHalal}`}
                          >
                            <span>
                              <PlusOutlined className={styles.plusIcon} />
                              {line.name}
                            </span>
                            <span>{line.pct}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  financialView && (
                    <div className={styles.formulaBox}>
                      <p>{financialView.formula.line1}</p>
                      <p>{financialView.formula.line2}</p>
                      <p>
                        <strong>{financialView.formula.example}</strong>
                      </p>
                    </div>
                  )
                ),
            },
          ]}
        />
      </div>
      <ShariahReportFaq screening={data} />
    </div>
  );
}
