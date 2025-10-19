import { Flex, Tag } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useState } from "react";
import dayjs from "dayjs";
import Tabs from "../../components/CustomAntdComponents/Tabs";
import { Button } from "../../components/CustomAntdComponents/Button";
import { useAuth } from "../../../api/auth/AuthProvider";
import { StockAnalyticsEditModal } from "./components/StockAnalyticsEditModal/StockAnalyticsEditModal";

export const StockAnalysesTableTitle = () => {
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const showDataManipulationButtons = userRole === "super-admin";
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddClick = () => {
    setIsModalOpen(true);
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
  };

  const handleModalSave = () => {
    // TODO: Implement save stock analytics logic here
    console.log("Save stock analytics functionality to be implemented");
    setIsModalOpen(false);
  };

  return (
    <>
      <Flex
        align="start"
        justify="space-between"
        gap={8}
        style={{ padding: "20px 24px" }}
      >
        <Flex align="start" gap={8}>
          Stock Analyses
          <Tag
            style={{
              padding: "2px 8px",
              borderRadius: "9999px",
              textTransform: "capitalize",
            }}
            color="purple"
          >
            Updated: {dayjs(new Date()).format("MMM DD, YYYY")}
          </Tag>
        </Flex>
        <Flex align="start" gap={16}>
          <Tabs
            items={[
              {
                label: "All",
                key: "all",
              },
              {
                label: "Cheap Stocks",
                key: "CheapStocks",
              },
              {
                label: "Big Stocks",
                key: "BigStocks",
              },
              {
                label: "Investors",
                key: "Investors",
              },
            ]}
          />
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

      <StockAnalyticsEditModal
        open={isModalOpen}
        onCancel={handleModalCancel}
        onSave={handleModalSave}
      />
    </>
  );
};
