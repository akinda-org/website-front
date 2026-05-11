import { PlusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useQueryState } from "nuqs";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../api/auth/AuthProvider";
import { useStockCategories } from "../../../api/services/stock-category.hooks";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import { showDataMonipulationButtonsByRole } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import styles from "./StockAnalyses.module.css";
import { useTranslation } from "react-i18next";
import { translateStockCategoryName } from "./stockCategoryLabel";

interface StockAnalysesPageHeaderProps {
  last_updated: string;
}

export const StockAnalysesPageHeader: React.FC<StockAnalysesPageHeaderProps> = ({
  last_updated,
}) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const showDataManipulationButtons = showDataMonipulationButtonsByRole(
    userRole || "",
  );
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useQueryState("category", {
    defaultValue: "all",
  });

  const { data: categoriesResponse, isLoading: isCategoriesLoading } =
    useStockCategories();

  const lastUpdatedDayJs = dayjs(last_updated);
  const shouldShowLastUpdated = lastUpdatedDayJs.isValid();

  const handleAddClick = () => {
    navigate(Paths.CREATE_REPORT);
  };

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId === "all" ? "all" : categoryId);
  };

  const tabsItems = [
    { label: t("pages.stockAnalyses.all"), key: "all" },
    ...(categoriesResponse?.data.map((category) => ({
      label: translateStockCategoryName(category.name, t),
      key: category.id,
    })) || []),
  ];

  return (
    <div className={styles.pageHeader}>
      <div className={styles.titleSection}>
        <h1 className={styles.pageTitle}>{t("pages.stockAnalyses.title")}</h1>
        {shouldShowLastUpdated && (
          <p className={styles.pageSubtitle}>
            {t("pages.stockAnalyses.updated", {
              date: lastUpdatedDayJs.format("MMM DD, HH:mm"),
            })}
          </p>
        )}
      </div>

      <div className={styles.headerActions}>
        {!isCategoriesLoading && (
          <div className={styles.buttonGroup}>
            {tabsItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`${styles.buttonGroupItem} ${
                  selectedCategory === item.key
                    ? styles.buttonGroupItemActive
                    : ""
                }`}
                onClick={() => handleCategoryChange(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {!!showDataManipulationButtons && (
          <Button
            size="large"
            icon={<PlusOutlined />}
            type="primary"
            onClick={handleAddClick}
          >
            {t("pages.stockAnalyses.addStock")}
          </Button>
        )}
      </div>
    </div>
  );
};


