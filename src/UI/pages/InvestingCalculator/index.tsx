import { InfoCircleOutlined } from "@ant-design/icons";
import { Button, InputNumber, Table, Tooltip } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../../../api/auth/AuthProvider";
import {
  computeCompoundGrowth,
  type YearBreakdownRow,
} from "../../../utils/investing/compoundGrowth";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import styles from "./investingCalculator.module.css";
import { usePageSEO } from "../../../components/SEO";

type CalculatorInputs = {
  initial: number;
  monthly: number;
  rate: number;
  years: number;
};

/** Default form values — no projection until the user clicks Calculate. */
const DEFAULT_INPUTS: CalculatorInputs = {
  initial: 10_000,
  monthly: 500,
  rate: 15,
  years: 20,
};

const currency0 = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const currency2 = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

export default function InvestingCalculator() {
  usePageSEO("investingCalculator");
  const { user } = useAuth();
  const { t } = useTranslation();
  const p = "pages.investingCalculator.";

  const [draft, setDraft] = useState<CalculatorInputs>(DEFAULT_INPUTS);
  /** `null` until the user presses Calculate — then stats, chart, and table render. */
  const [applied, setApplied] = useState<CalculatorInputs | null>(null);

  const result = useMemo(() => {
    if (!applied) return null;
    return computeCompoundGrowth({
      initial: applied.initial,
      monthlyContribution: applied.monthly,
      annualRatePercent: applied.rate,
      years: applied.years,
    });
  }, [applied]);

  const chartData = useMemo(() => {
    if (!result) return [];
    return result.yearlyBreakdown.map((row) => ({
      year: row.year,
      portfolio: Math.round(row.portfolio * 100) / 100,
      contributed: Math.round(row.contributed * 100) / 100,
    }));
  }, [result]);

  const columns: ColumnsType<YearBreakdownRow> = useMemo(
    () => [
      {
        title: t(`${p}tableYear`),
        dataIndex: "year",
        key: "year",
        width: 72,
      },
      {
        title: t(`${p}tableContributed`),
        dataIndex: "contributed",
        key: "contributed",
        align: "right",
        render: (v: number) => currency0(v),
      },
      {
        title: t(`${p}tablePortfolio`),
        dataIndex: "portfolio",
        key: "portfolio",
        align: "right",
        render: (v: number) => currency0(v),
      },
      {
        title: t(`${p}tableGrowth`),
        dataIndex: "growth",
        key: "growth",
        align: "right",
        render: (v: number) => (
          <span
            className={
              v >= 0 ? styles.growthPositive : styles.growthNegative
            }
          >
            {currency0(v)}
          </span>
        ),
      },
    ],
    [p, t],
  );

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>{t(`${p}eyebrow`)}</p>
        <h1 className={styles.title}>{t(`${p}pageTitle`)}</h1>
        <p className={styles.subtitle}>{t(`${p}subtitle`)}</p>
      </header>

      <div className={styles.grid}>
        <section className={styles.panel} aria-labelledby="calc-inputs-heading">
          <h2 id="calc-inputs-heading" className={styles.panelTitle}>
            {t(`${p}inputsHeading`)}
          </h2>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <span className={styles.label}>{t(`${p}initialLabel`)}</span>
              <Tooltip title={t(`${p}initialTooltip`)}>
                <InfoCircleOutlined
                  style={{ color: "#98a2b3", fontSize: 14 }}
                  aria-hidden
                />
              </Tooltip>
            </div>
            <InputNumber
              min={0}
              max={100_000_000}
              step={100}
              value={draft.initial}
              onChange={(v) => setDraft((d) => ({ ...d, initial: Number(v) || 0 }))}
              style={{ width: "100%" }}
              formatter={(v) =>
                v === undefined || v === null
                  ? ""
                  : `$ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
              }
              parser={(s) => Number(String(s).replace(/\$\s?|(,*)/g, ""))}
            />
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <span className={styles.label}>{t(`${p}monthlyLabel`)}</span>
              <Tooltip title={t(`${p}monthlyTooltip`)}>
                <InfoCircleOutlined
                  style={{ color: "#98a2b3", fontSize: 14 }}
                  aria-hidden
                />
              </Tooltip>
            </div>
            <InputNumber
              min={0}
              max={1_000_000}
              step={25}
              value={draft.monthly}
              onChange={(v) => setDraft((d) => ({ ...d, monthly: Number(v) || 0 }))}
              style={{ width: "100%" }}
              formatter={(v) =>
                v === undefined || v === null
                  ? ""
                  : `$ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
              }
              parser={(s) => Number(String(s).replace(/\$\s?|(,*)/g, ""))}
            />
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <span className={styles.label}>{t(`${p}rateLabel`)}</span>
              <Tooltip title={t(`${p}rateTooltip`)}>
                <InfoCircleOutlined
                  style={{ color: "#98a2b3", fontSize: 14 }}
                  aria-hidden
                />
              </Tooltip>
            </div>
            <InputNumber
              min={-20}
              max={40}
              step={0.25}
              value={draft.rate}
              onChange={(v) => setDraft((d) => ({ ...d, rate: Number(v) || 0 }))}
              style={{ width: "100%" }}
              addonAfter={t(`${p}rateSuffix`)}
            />
          </div>

          <div className={styles.fieldLast}>
            <div className={styles.labelRow}>
              <span className={styles.label}>{t(`${p}yearsLabel`)}</span>
              <Tooltip title={t(`${p}yearsTooltip`)}>
                <InfoCircleOutlined
                  style={{ color: "#98a2b3", fontSize: 14 }}
                  aria-hidden
                />
              </Tooltip>
            </div>
            <InputNumber
              min={1}
              max={60}
              precision={0}
              step={1}
              value={draft.years}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  years: Math.min(60, Math.max(1, Math.round(Number(v) || 1))),
                }))
              }
              style={{ width: "100%" }}
              addonAfter={t(`${p}yearsSuffix`)}
            />
          </div>

          <div className={styles.buttonRow}>
            <Button type="primary" onClick={() => setApplied({ ...draft })}>
              {t(`${p}calculate`)}
            </Button>
            <Button
              onClick={() => {
                setDraft(DEFAULT_INPUTS);
                setApplied(null);
              }}
            >
              {t(`${p}reset`)}
            </Button>
          </div>
        </section>

        <div>
          {result && applied ? (
            <>
              <div className={styles.statsRow}>
                <div className={styles.statCard}>
                  <p className={styles.statLabel}>{t(`${p}statFinal`)}</p>
                  <p className={styles.statValue}>
                    {currency0(result.finalBalance)}
                  </p>
                </div>
                <div className={styles.statCard}>
                  <p className={styles.statLabel}>{t(`${p}statContributed`)}</p>
                  <p className={styles.statValue}>
                    {currency0(result.totalContributed)}
                  </p>
                </div>
                <div className={styles.statCard}>
                  <p className={styles.statLabel}>{t(`${p}statInterest`)}</p>
                  <p
                    className={`${styles.statValue} ${
                      result.interestEarned > 0 ? styles.statValueAccent : ""
                    }`}
                  >
                    {currency0(result.interestEarned)}
                  </p>
                </div>
              </div>

              <div className={styles.chartWrap}>
                <p className={styles.outcomeHeadline}>
                  {t(`${p}outcomeHeadline`, {
                    years: applied.years,
                    amount: currency0(result.finalBalance),
                  })}
                </p>
                <h3 className={styles.chartTitle}>{t(`${p}chartTitle`)}</h3>
                <div className={styles.chartInner}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{ top: 8, right: 8, left: 4, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f2f4f7" />
                      <XAxis
                        dataKey="year"
                        tick={{ fontSize: 11, fill: "#667085" }}
                        tickLine={false}
                        axisLine={{ stroke: "#e4e7ec" }}
                        label={{
                          value: t(`${p}chartYear`),
                          position: "bottom",
                          offset: -2,
                          fontSize: 11,
                          fill: "#667085",
                        }}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "#667085" }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) =>
                          v >= 1_000_000
                            ? `$${(v / 1_000_000).toFixed(1)}M`
                            : v >= 1000
                              ? `$${(v / 1000).toFixed(0)}k`
                              : `$${v}`
                        }
                      />
                      <RechartsTooltip
                        formatter={(value: number, name: string) => [
                          currency2(value),
                          name === "portfolio"
                            ? t(`${p}chartPortfolio`)
                            : t(`${p}chartContributed`),
                        ]}
                        labelFormatter={(y) => `${t(`${p}chartYear`)} ${y}`}
                        contentStyle={{
                          borderRadius: 8,
                          border: "1px solid #eaecf0",
                          fontSize: 13,
                        }}
                      />
                      <Legend
                        verticalAlign="bottom"
                        formatter={(value) =>
                          value === "portfolio"
                            ? t(`${p}chartPortfolio`)
                            : t(`${p}chartContributed`)
                        }
                      />
                      <Line
                        type="monotone"
                        dataKey="portfolio"
                        name="portfolio"
                        stroke="#6941c6"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="contributed"
                        name="contributed"
                        stroke="#12b76a"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={styles.tableSection}>
                <h3 className={styles.breakdownTitle}>
                  {t(`${p}breakdownTitle`)}
                </h3>
                <Table<YearBreakdownRow>
                  size="small"
                  pagination={false}
                  rowKey={(r) => String(r.year)}
                  columns={columns}
                  dataSource={result.yearlyBreakdown}
                  scroll={{ x: "max-content" }}
                />
              </div>
            </>
          ) : null}

          <div className={styles.disclaimer}>
            <p>{t(`${p}disclaimer`)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
