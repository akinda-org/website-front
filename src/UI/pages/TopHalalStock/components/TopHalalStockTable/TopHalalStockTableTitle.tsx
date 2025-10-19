import { PlusOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import { useState } from "react";
import { useAuth } from "../../../../../api/auth/AuthProvider";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import Select from "../../../../components/CustomAntdComponents/Select";
import { AddHalalStockModal } from "../AddHalalStockModal/AddHalalStockModal";

export const TopHalalStockTableTitle = ({
  onAddClick,
}: {
  onAddClick?: () => void;
}) => {
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const showDataMonipulationButtons = userRole === "super-admin";
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddClick = () => {
    setIsModalOpen(true);
    onAddClick?.();
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
  };

  const handleModalDone = () => {
    // TODO: Implement add stock logic here
    console.log("Add stock functionality to be implemented");
    setIsModalOpen(false);
  };

  return (
    <div>
      <Flex
        justify="space-between"
        align="center"
        style={{ padding: "20px 24px" }}
      >
        Top Halal Stocks
        {!!showDataMonipulationButtons && (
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
      <Flex
        justify="end"
        align="center"
        style={{ padding: "12px 24px", background: "#F5F5F5" }}
      >
        <Select placeholder="Sector" style={{ flex: "0 0 150px" }} />
      </Flex>

      <AddHalalStockModal
        open={isModalOpen}
        onCancel={handleModalCancel}
        onDone={handleModalDone}
      />
    </div>
  );
};
