import { App, Image, Spin } from "antd";
import { EditOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useMemo } from "react";
import {
  useParams,
  useNavigate,
  useSearchParams,
  useLocation,
  Link,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useReport } from "../../../api/services/report.hooks";
import { useStockAnalysis } from "../../../api/services/stock-analysis.hooks";
import { useStockCategories } from "../../../api/services/stock-category.hooks";
import { usePricingPlans } from "../../../api/services/pricing-plan.hooks";
import { PathGenerators } from "../../../router/paths";
import { API_BASE_URL } from "../../../api/config";
import { is402Error } from "../../../api/utils/error.utils";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { translateStockCategoryName } from "../StockAnalyses/stockCategoryLabel";
import {
  getRequiredPlanNameForCategory,
  parseAccessDeniedCategory,
  type ReportAccessLocationState,
} from "../../../utils/stockAnalysisAccess";
import styles from "./index.module.css";
import { showDataMonipulationButtonsByRole } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import { useAuth } from "../../../api/auth/AuthProvider";

const SIGNAL_CLASS_MAP: Record<string, string> = {
  "strong-buy": styles.strongBuy,
  buy: styles.buy,
  hold: styles.hold,
  sell: styles.sell,
  "strong-sell": styles.strongSell,
};

const SIGNAL_LABEL_MAP: Record<string, string> = {
  "strong-buy": "Strong Buy",
  buy: "Buy",
  hold: "Hold",
  sell: "Sell",
  "strong-sell": "Strong Sell",
};

function ReportDetail() {
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const { message } = App.useApp();
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const analysisId = searchParams.get("analysisId") || "";
  const categoryIdFromQuery = searchParams.get("category") || "";
  const ticketFromQuery = searchParams.get("ticket") || "";
  const companyFromQuery = searchParams.get("company") || "";
  const navigate = useNavigate();
  const showEditBtn = showDataMonipulationButtonsByRole(userRole || "");
  const accessState = (location.state as ReportAccessLocationState | null) ?? null;

  const { data: reportsResponse, isLoading, error } = useReport(id || "");
  const { data: analysisResponse, error: analysisError } =
    useStockAnalysis(analysisId);
  const { data: categoriesResponse, isLoading: isCategoriesLoading } =
    useStockCategories();
  const { data: pricingPlans, isLoading: isPricingPlansLoading } =
    usePricingPlans();

  const report = useMemo(() => reportsResponse?.data, [reportsResponse]);
  const analysis = useMemo(() => analysisResponse?.data, [analysisResponse]);

  const categoryNameFromId = useMemo(() => {
    const categoryId =
      categoryIdFromQuery ||
      accessState?.categoryId ||
      analysis?.category_id ||
      analysis?.category?.id;
    if (!categoryId) return null;
    return (
      categoriesResponse?.data.find((category) => category.id === categoryId)
        ?.name ?? null
    );
  }, [
    categoryIdFromQuery,
    accessState?.categoryId,
    analysis?.category_id,
    analysis?.category?.id,
    categoriesResponse?.data,
  ]);

  const lockedCategoryName = useMemo(() => {
    if (!error || !is402Error(error)) return null;
    return (
      parseAccessDeniedCategory(error) ||
      parseAccessDeniedCategory(analysisError) ||
      analysis?.category?.name ||
      accessState?.categoryName ||
      categoryNameFromId ||
      report?.stock_category ||
      null
    );
  }, [
    error,
    analysisError,
    analysis?.category?.name,
    accessState?.categoryName,
    categoryNameFromId,
    report?.stock_category,
  ]);

  const lockedStockLabel = useMemo(() => {
    const ticket =
      analysis?.ticket ||
      accessState?.ticket ||
      ticketFromQuery ||
      report?.ticket;
    const company =
      analysis?.company ||
      accessState?.company ||
      companyFromQuery ||
      report?.title;
    if (ticket && company && company !== ticket) {
      return `${company} (${ticket})`;
    }
    return ticket || company || null;
  }, [
    analysis?.ticket,
    analysis?.company,
    accessState?.ticket,
    accessState?.company,
    ticketFromQuery,
    companyFromQuery,
    report?.ticket,
    report?.title,
  ]);

  const requiredPlanName = useMemo(
    () => getRequiredPlanNameForCategory(lockedCategoryName, pricingPlans),
    [lockedCategoryName, pricingPlans],
  );

  const isLockMetaLoading =
    !!error &&
    is402Error(error) &&
    (isCategoriesLoading || isPricingPlansLoading);

  if (isLoading || isLockMetaLoading) {
    return (
      <div className={styles.loadingWrapper}>
        <Spin size="large" />
      </div>
    );
  }

  if (error && is402Error(error)) {
    const categoryLabel = lockedCategoryName
      ? translateStockCategoryName(lockedCategoryName, t)
      : null;

    const title = lockedStockLabel
      ? t("pages.lockDisplay.reportAccessDeniedTitle", {
          stock: lockedStockLabel,
        })
      : t("pages.lockDisplay.reportAccessDeniedTitleGeneric");

    let text = t("pages.lockDisplay.reportAccessDenied");
    if (requiredPlanName && categoryLabel) {
      text = t("pages.lockDisplay.reportAccessDeniedWithPlan", {
        plan: requiredPlanName,
        category: categoryLabel,
      });
    } else if (requiredPlanName) {
      text = t("pages.lockDisplay.reportAccessDeniedPlanOnly", {
        plan: requiredPlanName,
      });
    }

    return (
      <div className={styles.section}>
        <div className={styles.pageHeader}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => navigate(-1)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15.8334 10H4.16675M4.16675 10L10.0001 15.8333M4.16675 10L10.0001 4.16667"
                stroke="currentColor"
                strokeWidth="1.67"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to Stock Analyses
          </button>
        </div>
        <LockDisplay status={402} title={title} text={text} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.loadingWrapper}>
        Error loading report: {error.message}
      </div>
    );
  }

  if (!report) {
    return <div className={styles.loadingWrapper}>Report not found</div>;
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      message.success("Page link copied to clipboard!");
    } catch {
      message.error("Failed to copy the link.");
    }
  };

  const handleEdit = () => {
    if (!id) return;
    navigate(PathGenerators.EDIT_REPORT_ID(id));
  };

  const handleBack = () => {
    navigate(-1);
  };

  const resolveImageUrl = (url: string) => {
    if (/^https?:\/\//.test(url)) return url;
    return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const signal = analysis?.signal || null;
  const signalClass = signal ? SIGNAL_CLASS_MAP[signal] : null;
  const signalLabel = signal ? SIGNAL_LABEL_MAP[signal] || signal : null;

  return (
    <div className={styles.section}>
      <div className={styles.pageHeader}>
        <button type="button" className={styles.backButton} onClick={handleBack}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M15.8334 10H4.16675M4.16675 10L10.0001 15.8333M4.16675 10L10.0001 4.16667"
              stroke="currentColor"
              strokeWidth="1.67"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back to Stock Analyses
        </button>
        <div className={styles.headerRight}>
          {showEditBtn && (
            <button type="button" className={styles.editButton} onClick={handleEdit}>
              <EditOutlined />
              Edit
            </button>
          )}
          <button
            type="button"
            className={styles.copyLinkButton}
            onClick={handleCopyLink}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6.66675 6.66667V4.33333C6.66675 3.39991 6.66675 2.9332 6.8484 2.57668C7.00819 2.26308 7.26316 2.00811 7.57676 1.84832C7.93328 1.66667 8.39999 1.66667 9.33341 1.66667H15.6667C16.6002 1.66667 17.0669 1.66667 17.4234 1.84832C17.737 2.00811 17.992 2.26308 18.1518 2.57668C18.3334 2.9332 18.3334 3.39991 18.3334 4.33333V10.6667C18.3334 11.6001 18.3334 12.0668 18.1518 12.4233C17.992 12.7369 17.737 12.9919 17.4234 13.1517C17.0669 13.3333 16.6002 13.3333 15.6667 13.3333H13.3334M4.33341 18.3333H10.6667C11.6002 18.3333 12.0669 18.3333 12.4234 18.1517C12.737 17.9919 12.992 17.7369 13.1518 17.4233C13.3334 17.0668 13.3334 16.6001 13.3334 15.6667V9.33333C13.3334 8.39991 13.3334 7.9332 13.1518 7.57668C12.992 7.26308 12.737 7.00811 12.4234 6.84832C12.0669 6.66667 11.6002 6.66667 10.6667 6.66667H4.33341C3.39999 6.66667 2.93328 6.66667 2.57676 6.84832C2.26316 7.00811 2.00819 7.26308 1.8484 7.57668C1.66675 7.9332 1.66675 8.39991 1.66675 9.33333V15.6667C1.66675 16.6001 1.66675 17.0668 1.8484 17.4233C2.00819 17.7369 2.26316 17.9919 2.57676 18.1517C2.93328 18.3333 3.39999 18.3333 4.33341 18.3333Z"
                stroke="currentColor"
                strokeWidth="1.67"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Copy link
          </button>
        </div>
      </div>

      <div className={styles.titleCard}>
        <div className={styles.titleCardInner}>
          <h1 className={styles.reportTitle}>{report.title}</h1>
          <div className={styles.titleMeta}>
            <div className={styles.titleMetaLeft}>
              <Link to={`/symbol/${report.ticket}`} className={styles.tickerLink}>
                {report.ticket}
              </Link>
              {signalLabel && (
                <span className={`${styles.signalBadge} ${signalClass || ""}`}>
                  {signalLabel}
                </span>
              )}
              <span className={styles.halalBadge}>Halal</span>
            </div>
            <div className={styles.titleMetaRight}>
              <div className={styles.metaItem}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17.5 8.33333H2.5M13.3333 1.66667V5M6.66667 1.66667V5M6.5 18.3333H13.5C14.9001 18.3333 15.6002 18.3333 16.135 18.0608C16.6054 17.8212 16.9878 17.4387 17.2275 16.9683C17.5 16.4335 17.5 15.7335 17.5 14.3333V7.33333C17.5 5.93321 17.5 5.23314 17.2275 4.69836C16.9878 4.22795 16.6054 3.84551 16.135 3.60582C15.6002 3.33333 14.9001 3.33333 13.5 3.33333H6.5C5.09987 3.33333 4.39981 3.33333 3.86502 3.60582C3.39462 3.84551 3.01217 4.22795 2.77248 4.69836C2.5 5.23314 2.5 5.93321 2.5 7.33333V14.3333C2.5 15.7335 2.5 16.4335 2.77248 16.9683C3.01217 17.4387 3.39462 17.8212 3.86502 18.0608C4.39981 18.3333 5.09987 18.3333 6.5 18.3333Z"
                    stroke="#7F56D9"
                    strokeWidth="1.67"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{dayjs(report.created_at).format("MMM DD, YYYY h:mm A")}</span>
              </div>
              <div className={styles.metaItem}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M15.8334 16.6667C15.8334 15.5036 15.8334 14.9222 15.6899 14.449C15.3667 13.3837 14.533 12.55 13.4677 12.2268C12.9945 12.0833 12.413 12.0833 11.2501 12.0833H8.75007C7.5871 12.0833 7.00561 12.0833 6.53245 12.2268C5.46711 12.55 4.63343 13.3837 4.31027 14.449C4.16674 14.9222 4.16674 15.5036 4.16674 16.6667M13.7501 6.25C13.7501 8.32107 12.0711 10 10.0001 10C7.929 10 6.25007 8.32107 6.25007 6.25C6.25007 4.17893 7.929 2.5 10.0001 2.5C12.0711 2.5 13.7501 4.17893 13.7501 6.25Z"
                    stroke="#7F56D9"
                    strokeWidth="1.67"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{analysis?.given_by || report.author}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {report.url && (
        <div className={styles.chartContainer}>
          <div className={styles.chartCard}>
            <div className={styles.chartCardInner}>
              <Image
                className={styles.coverImage}
                src={resolveImageUrl(report.url)}
                alt={report.title}
              />
            </div>
          </div>
        </div>
      )}

      {report.bio && (
        <div className={styles.bodyContainer}>
          <div className={styles.bodyCard}>
            <div className={styles.bodyCardInner}>
              <div
                className={styles.bodyContent}
                dangerouslySetInnerHTML={{ __html: report.bio }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReportDetail;
