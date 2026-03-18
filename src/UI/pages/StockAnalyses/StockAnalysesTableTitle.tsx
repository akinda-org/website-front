import { PlusOutlined } from "@ant-design/icons";
import { Flex, Tag } from "antd";
import dayjs from "dayjs";
import { useQueryState } from "nuqs";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../api/auth/AuthProvider";
import { useStockCategories } from "../../../api/services/stock-category.hooks";
import { useIsMobile } from "../../../hooks/useIsMobile";
import { Paths } from "../../../router/paths";
import { Button } from "../../components/CustomAntdComponents/Button";
import Tabs from "../../components/CustomAntdComponents/Tabs";
import CustomSelect from "../../components/CustomSelect/CustomSelect";
import { showDataMonipulationButtonsByRole } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";

export const StockAnalysesTableTitle = ({
  last_updated,
}: {
  last_updated: string;
}) => {
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const showDataManipulationButtons = showDataMonipulationButtonsByRole(
    userRole || "",
  );
  const navigate = useNavigate();
  const isMobile = useIsMobile();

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

  const handleSelectChange = (value: string | undefined) => {
    const newValue = value || "all";
    setSelectedCategory(newValue);
  };

  const tabsItems = [
    {
      label: "All",
      key: "all",
    },
    ...(categoriesResponse?.data.map((category) => ({
      label: category.name,
      key: category.id,
    })) || []),
  ];

  const selectOptions = tabsItems.map((item) => ({
    label: item.label,
    value: item.key,
  }));

  return (
    <>
      <Flex
        align="start"
        justify="space-between"
        gap={8}
        style={{ padding: "20px 24px" }}
        wrap={true}
      >
        <Flex align="start" gap={8} wrap>
          Stock Analyses
          {shouldShowLastUpdated ? (
            <Tag
              style={{
                padding: "2px 8px",
                borderRadius: "9999px",
                textTransform: "capitalize",
              }}
              color="purple"
            >
              Updated: {lastUpdatedDayJs.format("MMM DD, YYYY")}
            </Tag>
          ) : null}
        </Flex>
        <Flex align="start" gap={16} wrap>
          {!isCategoriesLoading ? (
            isMobile ? (
              <CustomSelect
                value={selectedCategory}
                onChange={handleSelectChange}
                placeholder="Select category"
                options={selectOptions}
              />
            ) : (
              <Tabs
                items={tabsItems}
                activeKey={selectedCategory}
                onChange={handleCategoryChange}
              />
            )
          ) : null}
          {!!showDataManipulationButtons && (
            <Button
              size="large"
              icon={<PlusOutlined />}
              type="primary"
              onClick={handleAddClick}
            >
              Add stock
            </Button>
          )}
        </Flex>
      </Flex>
    </>
  );
};
