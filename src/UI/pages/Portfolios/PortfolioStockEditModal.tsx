import { message } from "antd";
import React, { useEffect, useState } from "react";
import { BriefCaseIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import type { PortfolioStock } from "../../../api/services/portfolio.type";
import { usePortfoliosContext } from "./Portfolios.context";

interface PortfolioStockEditModalProps {
  open: boolean;
  onClose: () => void;
  stock?: PortfolioStock | null;
}

export const PortfolioStockEditModal: React.FC<
  PortfolioStockEditModalProps
> = ({ open, onClose, stock }) => {
  const [ticker, setTicker] = useState<string>("");
  const { updateStock, isUpdatingStock } = usePortfoliosContext();

  useEffect(() => {
    if (open && stock) {
      setTicker(stock.ticker);
    }
  }, [open, stock]);

  const handleSubmit = async () => {
    if (!stock) {
      return;
    }

    const trimmedTicker = ticker.trim().toUpperCase();
    if (!trimmedTicker) {
      message.warning("Ticker is required.");
      return;
    }

    try {
      await updateStock(stock.id, trimmedTicker);
      onClose();
    } catch (error) {
      console.error("Update stock failed:", error);
    }
  };

  const handleCancel = () => {
    onClose();
    setTicker(stock?.ticker ?? "");
  };

  return (
    <BaseModal
      open={open}
      onCancel={handleCancel}
      width={360}
      title="Update Portfolio Stock"
      subtitle={`Update ticker for ${stock?.company ?? "selected stock"}`}
      icon={<BriefCaseIcon />}
      footer={
        <>
          <Button onClick={handleCancel} disabled={isUpdatingStock}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleSubmit}
            loading={isUpdatingStock}
            disabled={!ticker.trim()}
          >
            Save
          </Button>
        </>
      }
    >
      <Input
        placeholder="Ticker"
        value={ticker}
        onChange={(event) => setTicker(event.target.value)}
      />
    </BaseModal>
  );
};
