import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import dayjs from "dayjs";
import { useIsMobile } from "../../../../hooks/useIsMobile";
import type { PricingPlanHistoryItem } from "../../../../api/services/pricing-plan.type";

type BillingStatus = "paid" | "payment_error" | "auto_renewal_off";

interface Props {
  history: PricingPlanHistoryItem[];
  total: number;
  page: number;
  pageSize: number;
  loading?: boolean;
  currentPlanName?: string;
  currentPlanPrice?: number;
  currency?: string;
  /** When embedded in checkout, spacing comes from parent gap (8px). */
  noTopMargin?: boolean;
  /** Dense table rows/padding for checkout. */
  compact?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50];

const useStyles = createUseStyles({
  root: {
    marginTop: "24px",
    width: "100%",
  },
  rootFlush: {
    marginTop: 0,
    width: "100%",
  },
  card: {
    background: "#fdfdfd",
    border: "1px solid #e9eaeb",
    borderRadius: "12px",
    boxShadow: "0px 1px 2px 0px rgba(10, 13, 18, 0.05)",
    overflow: "hidden",
    width: "100%",
  },
  heading: {
    padding: ({ compact }: { compact?: boolean }) =>
      compact ? "6px 12px 2px" : "12px 20px 8px",
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "#181d27",
  },
  tableWrap: {
    background: "#ffffff",
    borderTop: "1px solid #e9eaeb",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    tableLayout: "fixed",
  },
  colAmount: {
    width: "108px",
  },
  colDate: {
    width: "127px",
  },
  colPayment: {
    width: "168px",
  },
  colPlanStatus: {
    width: "108px",
  },
  th: {
    height: ({ compact }: { compact?: boolean }) => (compact ? "32px" : "44px"),
    padding: ({ compact }: { compact?: boolean }) =>
      compact ? "6px 12px" : "12px 24px",
    textAlign: "left",
    fontFamily: "Inter",
    fontSize: "12px",
    fontWeight: 600,
    lineHeight: "18px",
    color: "#717680",
    background: "#ffffff",
    borderBottom: "1px solid #e9eaeb",
    whiteSpace: "nowrap",
  },
  thInvoice: {
    paddingLeft: ({ compact }: { compact?: boolean }) =>
      compact ? "12px" : "20px",
    paddingRight: ({ compact }: { compact?: boolean }) =>
      compact ? "12px" : "24px",
  },
  td: {
    height: ({ compact }: { compact?: boolean }) => (compact ? "auto" : "72px"),
    padding: ({ compact }: { compact?: boolean }) =>
      compact ? "6px 12px" : "16px 24px",
    fontFamily: "Inter",
    fontSize: "14px",
    lineHeight: "20px",
    color: "#535862",
    borderBottom: "1px solid #e9eaeb",
    verticalAlign: "middle",
    whiteSpace: "nowrap",
  },
  tdInvoice: {
    paddingLeft: ({ compact }: { compact?: boolean }) =>
      compact ? "12px" : "20px",
    paddingRight: ({ compact }: { compact?: boolean }) =>
      compact ? "12px" : "24px",
    fontWeight: 500,
    color: "#181d27",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "2px",
    padding: "2px 8px 2px 6px",
    borderRadius: "9999px",
    fontFamily: "Inter",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
    whiteSpace: "nowrap",
  },
  badgePaid: {
    background: "#ecfdf3",
    border: "1px solid #abefc6",
    color: "#067647",
  },
  badgeError: {
    background: "#fef3f2",
    border: "1px solid #fecdca",
    color: "#b42318",
  },
  badgeRenewalOff: {
    background: "#fef6ee",
    border: "1px solid #f9dbaf",
    color: "#b93815",
  },
  planBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 12px",
    borderRadius: "6px",
    fontFamily: "Inter",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
    whiteSpace: "nowrap",
  },
  planBadgeActive: {
    background: "#ecfdf3",
    color: "#027a48",
  },
  planBadgeInactive: {
    background: "#fef3f2",
    color: "#b42318",
  },
  footer: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    padding: ({ compact }: { compact?: boolean }) =>
      compact ? "6px 12px" : "12px 24px 16px",
    borderTop: "1px solid #e9eaeb",
    background: "#ffffff",
  },
  pageSizeBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: ({ compact }: { compact?: boolean }) =>
      compact ? "6px 10px" : "10px 14px",
    border: "1px solid #d5d7da",
    borderRadius: "8px",
    background: "#ffffff",
    boxShadow: "0px 1px 2px 0px rgba(10, 13, 18, 0.05)",
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "#414651",
    cursor: "pointer",
  },
  pageSizeMenu: {
    position: "absolute",
    bottom: "calc(100% + 4px)",
    left: 0,
    minWidth: "120px",
    background: "#ffffff",
    border: "1px solid #e9eaeb",
    borderRadius: "8px",
    boxShadow: "0px 4px 6px -2px rgba(10, 13, 18, 0.03), 0px 12px 16px -4px rgba(10, 13, 18, 0.08)",
    padding: "4px",
    zIndex: 10,
  },
  pageSizeOpt: {
    display: "block",
    width: "100%",
    padding: "8px 12px",
    border: "none",
    borderRadius: "6px",
    background: "transparent",
    textAlign: "left",
    fontFamily: "Inter",
    fontSize: "14px",
    color: "#414651",
    cursor: "pointer",
    "&:hover": { background: "#fafafa" },
  },
  pageSizeWrap: {
    position: "relative",
  },
  pagination: {
    display: "inline-flex",
    border: "1px solid #d5d7da",
    borderRadius: "8px",
    overflow: "hidden",
    boxShadow: "0px 1px 1px 0px rgba(10, 13, 18, 0.05)",
  },
  pageBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    minHeight: ({ compact }: { compact?: boolean }) => (compact ? "32px" : "40px"),
    minWidth: ({ compact }: { compact?: boolean }) => (compact ? "32px" : "40px"),
    padding: ({ compact }: { compact?: boolean }) =>
      compact ? "6px 10px" : "8px 16px",
    border: "none",
    borderRight: "1px solid #d5d7da",
    background: "#ffffff",
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "#717680",
    cursor: "pointer",
    transition: "background 0.15s ease, color 0.15s ease",
    "&:last-child": { borderRight: "none" },
    "&:hover:not(:disabled)": { background: "#fafafa", color: "#252b37" },
    "&:disabled": { opacity: 0.5, cursor: "not-allowed" },
  },
  pageBtnActive: {
    background: "#fafafa",
    color: "#252b37",
  },
  pageBtnNav: {
    color: "#414651",
  },
  empty: {
    padding: ({ compact }: { compact?: boolean }) =>
      compact ? "16px 12px" : "48px 24px",
    textAlign: "center",
    fontFamily: "Inter",
    fontSize: "14px",
    color: "#535862",
  },
  loading: {
    padding: ({ compact }: { compact?: boolean }) =>
      compact ? "16px 12px" : "48px 24px",
    textAlign: "center",
    color: "#717680",
    fontFamily: "Inter",
    fontSize: "14px",
  },
  mobileList: {
    display: "flex",
    flexDirection: "column",
    borderTop: "1px solid #e9eaeb",
  },
  mobileCard: {
    padding: "12px",
    borderBottom: "1px solid #e9eaeb",
    background: "#ffffff",
    "&:last-child": { borderBottom: "none" },
  },
  mobileCardTitle: {
    margin: "0 0 10px",
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#181d27",
    wordBreak: "break-word",
  },
  mobileRows: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "10px",
  },
  mobileRow: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "12px",
  },
  mobileLabel: {
    flexShrink: 0,
    fontFamily: "Inter",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
    color: "#717680",
  },
  mobileValue: {
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    color: "#535862",
    textAlign: "right",
  },
  mobileBadges: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    alignItems: "center",
  },
  footerMobile: {
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    gap: "12px",
    padding: ({ compact }: { compact?: boolean }) =>
      compact ? "10px 12px" : "12px 16px",
    borderTop: "1px solid #e9eaeb",
    background: "#ffffff",
  },
  paginationMobile: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    width: "100%",
  },
  paginationMobileInfo: {
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#535862",
    whiteSpace: "nowrap",
  },
  pageBtnMobile: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "4px",
    flex: "1 1 0",
    minWidth: 0,
    minHeight: "40px",
    padding: "8px 10px",
    border: "1px solid #d5d7da",
    borderRadius: "8px",
    background: "#ffffff",
    boxShadow: "0px 1px 1px 0px rgba(10, 13, 18, 0.05)",
    fontFamily: "Inter",
    fontSize: "13px",
    fontWeight: 600,
    lineHeight: "18px",
    color: "#414651",
    cursor: "pointer",
    "&:disabled": { opacity: 0.5, cursor: "not-allowed" },
    "@media (max-width: 400px)": {
      fontSize: "0",
      gap: 0,
      "& svg": { flexShrink: 0 },
    },
  },
  pageSizeBtnMobile: {
    width: "100%",
    justifyContent: "space-between",
  },
});

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const XIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const PauseIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <circle cx="12" cy="12" r="10" />
    <path d="M10 15V9M14 15V9" />
  </svg>
);

const ChevronDown = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const ChevronLeft = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const ChevronRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

function resolveStatus(item: PricingPlanHistoryItem): BillingStatus {
  if (item.action === "cancelled") return "auto_renewal_off";
  return "paid";
}

function formatInvoiceLabel(
  item: PricingPlanHistoryItem,
  currentPlanLabel: string,
): string {
  const period = dayjs(item.created_at).format("MMM YYYY");
  const base = `${item.pricing_plan_name} – ${period}`;
  if (item.is_active) {
    return `${base} (${currentPlanLabel})`;
  }
  return base;
}

function formatAmount(
  item: PricingPlanHistoryItem,
  currentPlanName: string | undefined,
  currentPlanPrice: number | undefined,
  currency: string,
): string {
  const symbol = currency === "USD" ? "$" : `${currency} `;
  if (
    currentPlanName &&
    currentPlanPrice != null &&
    item.pricing_plan_name === currentPlanName &&
    (item.action === "activated" || item.action === "renewed")
  ) {
    return `${symbol}${currentPlanPrice.toFixed(2)}`;
  }
  return "—";
}

/** Build page numbers with ellipsis, e.g. [1, 2, 3, "…", 10]. */
function buildPageList(current: number, totalPages: number): (number | "…")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | "…")[] = [1];
  if (current > 3) pages.push("…");
  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (current < totalPages - 2) pages.push("…");
  pages.push(totalPages);
  return pages;
}

export const BillingHistoryTable: React.FC<Props> = ({
  history,
  total,
  page,
  pageSize,
  loading = false,
  currentPlanName,
  currentPlanPrice,
  currency = "USD",
  noTopMargin = false,
  compact = false,
  onPageChange,
  onPageSizeChange,
}) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const classes = useStyles({ compact });
  const rootClass = noTopMargin ? classes.rootFlush : classes.root;
  const [pageSizeOpen, setPageSizeOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageList = useMemo(
    () => buildPageList(page, totalPages),
    [page, totalPages],
  );

  const currentPlanLabel = t("pages.subscriptions.billingHistoryTable.currentPlan");

  const statusConfig: Record<
    BillingStatus,
    { label: string; className: string; icon: React.ReactNode }
  > = {
    paid: {
      label: t("pages.subscriptions.billingHistoryTable.statusPaid"),
      className: classes.badgePaid,
      icon: <CheckIcon />,
    },
    payment_error: {
      label: t("pages.subscriptions.billingHistoryTable.statusPaymentError"),
      className: classes.badgeError,
      icon: <XIcon />,
    },
    auto_renewal_off: {
      label: t("pages.subscriptions.billingHistoryTable.statusAutoRenewalOff"),
      className: classes.badgeRenewalOff,
      icon: <PauseIcon />,
    },
  };

  const pageSizeControl = (
    <div className={classes.pageSizeWrap}>
      <button
        type="button"
        className={`${classes.pageSizeBtn}${isMobile ? ` ${classes.pageSizeBtnMobile}` : ""}`}
        onClick={() => setPageSizeOpen((o) => !o)}
        aria-expanded={pageSizeOpen}
        aria-haspopup="listbox"
      >
        {t("pages.subscriptions.billingHistoryTable.rowsPerPage", {
          count: pageSize,
        })}
        <ChevronDown />
      </button>
      {pageSizeOpen && (
        <div className={classes.pageSizeMenu} role="listbox">
          {PAGE_SIZE_OPTIONS.map((size) => (
            <button
              key={size}
              type="button"
              role="option"
              aria-selected={size === pageSize}
              className={classes.pageSizeOpt}
              onClick={() => {
                onPageSizeChange(size);
                setPageSizeOpen(false);
              }}
            >
              {t("pages.subscriptions.billingHistoryTable.rowsPerPage", {
                count: size,
              })}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const renderMobileCards = () => {
    if (loading) {
      return (
        <div className={classes.loading}>
          {t("pages.subscriptions.billingHistoryTable.loading")}
        </div>
      );
    }
    if (history.length === 0) {
      return (
        <div className={classes.empty}>
          {t("pages.subscriptions.billingHistoryTable.empty")}
        </div>
      );
    }
    return (
      <div className={classes.mobileList}>
        {history.map((item) => {
          const status = resolveStatus(item);
          const badge = statusConfig[status];
          return (
            <article key={item.id} className={classes.mobileCard}>
              <h4 className={classes.mobileCardTitle}>
                {formatInvoiceLabel(item, currentPlanLabel)}
              </h4>
              <div className={classes.mobileRows}>
                <div className={classes.mobileRow}>
                  <span className={classes.mobileLabel}>
                    {t("pages.subscriptions.billingHistoryTable.amount")}
                  </span>
                  <span className={classes.mobileValue}>
                    {formatAmount(
                      item,
                      currentPlanName,
                      currentPlanPrice,
                      currency,
                    )}
                  </span>
                </div>
                <div className={classes.mobileRow}>
                  <span className={classes.mobileLabel}>
                    {t("pages.subscriptions.billingHistoryTable.date")}
                  </span>
                  <span className={classes.mobileValue}>
                    {dayjs(item.created_at).format("MMM D, YYYY")}
                  </span>
                </div>
              </div>
              <div className={classes.mobileBadges}>
                <span className={`${classes.badge} ${badge.className}`}>
                  {badge.icon}
                  {badge.label}
                </span>
                <span
                  className={`${classes.planBadge} ${
                    item.is_active
                      ? classes.planBadgeActive
                      : classes.planBadgeInactive
                  }`}
                >
                  {item.is_active
                    ? t("pages.subscriptions.table.active")
                    : t("pages.subscriptions.table.inactive")}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  return (
    <section className={rootClass} aria-label={t("pages.subscriptions.billingHistory")}>
      <div className={classes.card}>
        <h3 className={classes.heading}>
          {t("pages.subscriptions.billingHistory")}
        </h3>

        {isMobile ? (
          renderMobileCards()
        ) : (
        <div className={classes.tableWrap}>
          <table className={classes.table}>
            <colgroup>
              <col />
              <col className={classes.colAmount} />
              <col className={classes.colDate} />
              <col className={classes.colPayment} />
              <col className={classes.colPlanStatus} />
            </colgroup>
            <thead>
              <tr>
                <th className={`${classes.th} ${classes.thInvoice}`} scope="col">
                  {t("pages.subscriptions.billingHistoryTable.invoice")}
                </th>
                <th className={classes.th} scope="col">
                  {t("pages.subscriptions.billingHistoryTable.amount")}
                </th>
                <th className={classes.th} scope="col">
                  {t("pages.subscriptions.billingHistoryTable.date")}
                </th>
                <th className={classes.th} scope="col">
                  {t("pages.subscriptions.billingHistoryTable.paymentStatus")}
                </th>
                <th className={classes.th} scope="col">
                  {t("pages.subscriptions.table.status")}
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className={classes.loading}>
                    {t("pages.subscriptions.billingHistoryTable.loading")}
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={5} className={classes.empty}>
                    {t("pages.subscriptions.billingHistoryTable.empty")}
                  </td>
                </tr>
              ) : (
                history.map((item) => {
                  const status = resolveStatus(item);
                  const badge = statusConfig[status];
                  return (
                    <tr key={item.id}>
                      <td className={`${classes.td} ${classes.tdInvoice}`}>
                        {formatInvoiceLabel(item, currentPlanLabel)}
                      </td>
                      <td className={classes.td}>
                        {formatAmount(
                          item,
                          currentPlanName,
                          currentPlanPrice,
                          currency,
                        )}
                      </td>
                      <td className={classes.td}>
                        {dayjs(item.created_at).format("MMM D, YYYY")}
                      </td>
                      <td className={classes.td}>
                        <span className={`${classes.badge} ${badge.className}`}>
                          {badge.icon}
                          {badge.label}
                        </span>
                      </td>
                      <td className={classes.td}>
                        <span
                          className={`${classes.planBadge} ${
                            item.is_active
                              ? classes.planBadgeActive
                              : classes.planBadgeInactive
                          }`}
                        >
                          {item.is_active
                            ? t("pages.subscriptions.table.active")
                            : t("pages.subscriptions.table.inactive")}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        )}

        {total > 0 && isMobile && (
          <div className={classes.footerMobile}>
            {pageSizeControl}
            <div
              className={classes.paginationMobile}
              role="navigation"
              aria-label={t("pages.subscriptions.billingHistoryTable.pagination")}
            >
              <button
                type="button"
                className={classes.pageBtnMobile}
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
              >
                <ChevronLeft />
                {t("pages.subscriptions.billingHistoryTable.previous")}
              </button>
              <span className={classes.paginationMobileInfo}>
                {page} / {totalPages}
              </span>
              <button
                type="button"
                className={classes.pageBtnMobile}
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
              >
                {t("pages.subscriptions.billingHistoryTable.next")}
                <ChevronRight />
              </button>
            </div>
          </div>
        )}

        {total > 0 && !isMobile && (
          <div className={classes.footer}>
            {pageSizeControl}

            <div
              className={classes.pagination}
              role="navigation"
              aria-label={t("pages.subscriptions.billingHistoryTable.pagination")}
            >
              <button
                type="button"
                className={`${classes.pageBtn} ${classes.pageBtnNav}`}
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
              >
                <ChevronLeft />
                {t("pages.subscriptions.billingHistoryTable.previous")}
              </button>
              {pageList.map((p, idx) =>
                p === "…" ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className={classes.pageBtn}
                    aria-hidden
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    className={`${classes.pageBtn}${p === page ? ` ${classes.pageBtnActive}` : ""}`}
                    aria-current={p === page ? "page" : undefined}
                    onClick={() => onPageChange(p)}
                  >
                    {p}
                  </button>
                ),
              )}
              <button
                type="button"
                className={`${classes.pageBtn} ${classes.pageBtnNav}`}
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
              >
                {t("pages.subscriptions.billingHistoryTable.next")}
                <ChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
