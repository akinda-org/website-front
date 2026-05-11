import {
  BankOutlined,
  DollarOutlined,
  DownOutlined,
  PercentageOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { Collapse, Segmented } from "antd";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Color } from "../../../../../../../assets/colors";
import { HalalRatingSection } from "./HalalRatingSection";
import {
  demoBusinessActivity,
  demoInterestDebt,
  demoInterestSecurities,
  PLACEHOLDER_HALAL_RATING,
  type ScreeningMetricId,
} from "./shariahReportDemoData";
import { ShariahReportFaq } from "./ShariahReportFaq";
import styles from "./shariahReport.module.css";

const P = "pages.topHalal.info.shariahReport.";

/** Financial gauge: compliant vs non-compliant (not halal/doubtful/haram categories) */
const GAUGE_COLORS = {
  compliant: Color.success[300],
  nonCompliant: Color.error[300],
};
/** Business activity donut — halal / doubtful / not halal (fixed semantic colors) */
const DONUT_COLORS = {
  halal: "#079455",
  doubtful: "#f79009",
  notHalal: "#f04438",
};

function SemicircleGauge({ percent }: { percent: number }) {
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
      <div className={styles.gaugeValue}>{v.toFixed(2)}%</div>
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

export default function ShariahReport() {
  const { t } = useTranslation();
  const [metric, setMetric] = useState<ScreeningMetricId>("business-activity");
  const [displayMode, setDisplayMode] = useState<"percent" | "currency">(
    "percent",
  );

  const descKey = useMemo(() => {
    if (metric === "business-activity") return `${P}businessActivityDesc`;
    if (metric === "interest-securities") return `${P}interestSecuritiesDesc`;
    return `${P}interestDebtDesc`;
  }, [metric]);

  const financialDemo =
    metric === "interest-securities" ? demoInterestSecurities : demoInterestDebt;

  return (
    <div className={styles.page}>
      <HalalRatingSection rating={PLACEHOLDER_HALAL_RATING} />

      <div className={styles.screeningGrid}>
        <div>
          <p className={styles.sectionLabel}>{t(`${P}businessScreening`)}</p>
          <button
            type="button"
            className={`${styles.screeningCard} ${metric === "business-activity" ? styles.screeningCardSelected : ""}`}
            onClick={() => setMetric("business-activity")}
          >
            <div className={styles.cardTitle}>{t(`${P}businessActivity`)}</div>
            <span className={styles.passBadge}>{t(`${P}pass`)}</span>
            <BankOutlined className={styles.cardIcon} />
            {metric === "business-activity" && (
              <span className={styles.caret} />
            )}
          </button>
        </div>

        <div>
          <p className={styles.sectionLabel}>{t(`${P}financialScreening`)}</p>
          <div className={styles.financialCards}>
            <button
              type="button"
              className={`${styles.screeningCard} ${metric === "interest-securities" ? styles.screeningCardSelected : ""}`}
              onClick={() => setMetric("interest-securities")}
            >
              <div className={styles.cardTitle}>
                {t(`${P}interestSecurities`)}
              </div>
              <span className={styles.passBadge}>{t(`${P}pass`)}</span>
              {metric === "interest-securities" && (
                <span className={styles.caret} />
              )}
            </button>
            <button
              type="button"
              className={`${styles.screeningCard} ${metric === "interest-debt" ? styles.screeningCardSelected : ""}`}
              onClick={() => setMetric("interest-debt")}
            >
              <div className={styles.cardTitle}>{t(`${P}interestDebt`)}</div>
              <span className={styles.passBadge}>{t(`${P}pass`)}</span>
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
          <span className={styles.passBadge}>{t(`${P}pass`)}</span>
        </div>

        {metric === "business-activity" ? (
          <>
            <div className={styles.chartRow}>
              <BusinessDonut
                halal={demoBusinessActivity.donut.halal}
                doubtful={demoBusinessActivity.donut.doubtful}
                notHalal={demoBusinessActivity.donut.notHalal}
              />
              <div className={styles.legendCol}>
                <div className={styles.legendItem}>
                  <span
                    className={styles.legendSwatch}
                    style={{ background: DONUT_COLORS.halal }}
                  />
                  <span>
                    <strong>{t(`${P}halal`)}</strong>:{" "}
                    {demoBusinessActivity.donut.halal}%
                  </span>
                </div>
                <div className={styles.legendItem}>
                  <span
                    className={styles.legendSwatch}
                    style={{ background: DONUT_COLORS.doubtful }}
                  />
                  <span>
                    <strong>{t(`${P}doubtful`)}</strong>:{" "}
                    {demoBusinessActivity.donut.doubtful}%
                  </span>
                </div>
                <div className={styles.legendItem}>
                  <span
                    className={styles.legendSwatch}
                    style={{ background: DONUT_COLORS.notHalal }}
                  />
                  <span>
                    <strong>{t(`${P}notHalal`)}</strong>:{" "}
                    {demoBusinessActivity.donut.notHalal}%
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
        ) : (
          <>
            <div className={styles.chartRow}>
              <SemicircleGauge percent={financialDemo.gaugePercent} />
              <div className={styles.legendCol}>
                <div className={styles.legendItem}>
                  <span
                    className={styles.legendSwatch}
                    style={{ background: GAUGE_COLORS.compliant }}
                  />
                  <span>
                    <strong>{t(`${P}compliantLabel`)}</strong> —{" "}
                    {t(`${P}compliantRange`)}
                  </span>
                </div>
                <div className={styles.legendItem}>
                  <span
                    className={styles.legendSwatch}
                    style={{ background: GAUGE_COLORS.nonCompliant }}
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
        )}

        <div className={styles.toolbar}>
          <Segmented
            value={displayMode}
            aria-label={`${displayMode}`}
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
                        {demoBusinessActivity.calculationRows.map((row) => (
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
                      <p>{demoBusinessActivity.formula.line1}</p>
                      <p>{demoBusinessActivity.formula.line2}</p>
                      <p>
                        <strong>{demoBusinessActivity.formula.example}</strong>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className={styles.calcGrid}>
                    <table className={styles.calcTable}>
                      <tbody>
                        {financialDemo.calculationRows.map((row) => (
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
                      <p>{financialDemo.formula.line1}</p>
                      <p>{financialDemo.formula.line2}</p>
                      <p>
                        <strong>{financialDemo.formula.example}</strong>
                      </p>
                    </div>
                  </div>
                ),
            },
            {
              key: "detail",
              label: t(`${P}detailedReport`),
              children:
                metric === "business-activity" ? (
                  <div>
                    <p className={styles.groupLabel}>{t(`${P}grossSales`)}</p>
                    <div className={styles.revenueBlock}>
                      <div
                        className={`${styles.revenueHeader} ${styles.revenueHeaderHalal}`}
                      >
                        <span>{t(`${P}halalRevenue`)}</span>
                        <span>{demoBusinessActivity.grossSalesHalal.headerPct}</span>
                      </div>
                      {demoBusinessActivity.grossSalesHalal.lines.map((line) => (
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

                    <div className={styles.revenueBlock}>
                      <div
                        className={`${styles.revenueHeader} ${styles.revenueHeaderDoubtful}`}
                      >
                        <span>{t(`${P}doubtfulRevenue`)}</span>
                        <span>{demoBusinessActivity.doubtfulBlock.headerPct}</span>
                      </div>
                      {demoBusinessActivity.doubtfulBlock.lines.map((line) => (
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

                    <p className={styles.groupLabel}>{t(`${P}otherIncome`)}</p>

                    <div className={styles.revenueBlock}>
                      <div
                        className={`${styles.revenueHeader} ${styles.revenueHeaderHalal}`}
                      >
                        <span>{t(`${P}halalIncome`)}</span>
                        <span>{demoBusinessActivity.halalIncomeBlock.headerPct}</span>
                      </div>
                      {demoBusinessActivity.halalIncomeBlock.lines.map(
                        (line) => (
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
                        ),
                      )}
                    </div>

                    <div className={styles.revenueBlock}>
                      <div
                        className={`${styles.revenueHeader} ${styles.revenueHeaderNotHalal}`}
                      >
                        <span>{t(`${P}notHalalIncome`)}</span>
                        <span>
                          {demoBusinessActivity.notHalalIncomeBlock.headerPct}
                        </span>
                      </div>
                      {demoBusinessActivity.notHalalIncomeBlock.lines.map(
                        (line) => (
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
                        ),
                      )}
                    </div>
                  </div>
                ) : (
                  <div className={styles.formulaBox}>
                    <p>{financialDemo.formula.line1}</p>
                    <p>{financialDemo.formula.line2}</p>
                    <p>
                      <strong>{financialDemo.formula.example}</strong>
                    </p>
                  </div>
                ),
            },
          ]}
        />
      </div>
      <ShariahReportFaq />
    </div>
  );
}
