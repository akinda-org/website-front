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
  onAllTabClicked,
}: {
  last_updated: string;
  onAllTabClicked?: () => void;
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

  const { data: categoriesResponse } = useStockCategories();

  const handleAddClick = () => {
    navigate(Paths.CREATE_REPORT);
  };

  const handleCategoryChange = (categoryId: string) => {
    if (categoryId === "all") {
      onAllTabClicked?.();
    }
    setSelectedCategory(categoryId === "all" ? "all" : categoryId);
  };

  const handleSelectChange = (value: string | undefined) => {
    const newValue = value || "all";
    if (newValue === "all") {
      onAllTabClicked?.();
    }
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
          <Tag
            style={{
              padding: "2px 8px",
              borderRadius: "9999px",
              textTransform: "capitalize",
            }}
            color="purple"
          >
            Updated: {dayjs(last_updated).format("MMM DD, YYYY")}
          </Tag>
        </Flex>
        <Flex align="start" gap={16} wrap>
          {isMobile ? (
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
          )}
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
