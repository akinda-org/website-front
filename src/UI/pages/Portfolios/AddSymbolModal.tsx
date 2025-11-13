import { Form, InputNumber, AutoComplete, Spin, message, Space } from "antd";
import { useState } from "react";
import { useSearchStocks } from "../../../api/services/stock-analysis.hooks";
import type { StockSearchResult } from "../../../api/services/stock-analysis.type";
import { BriefCaseIcon, SearchIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import styles from "./AddSymbolModal.module.css";
import { Input } from "../../components/CustomAntdComponents/Input";
import { usePortfoliosContext } from "./Portfolios.context";

interface AddSymbolModalProps {
  isAddSymbolModalOpen: boolean;
  setIsAddSymbolModalOpen: (isOpen: boolean) => void;
}

interface AddSymbolFormFields {
  symbol?: string;
  quantity: number;
}

export const AddSymbolModal: React.FC<AddSymbolModalProps> = ({
  isAddSymbolModalOpen,
  setIsAddSymbolModalOpen,
}) => {
  const [searchValue, setSearchValue] = useState<string>("");
  const [selectedStock, setSelectedStock] = useState<StockSearchResult | null>(
    null
  );
  const [form] = Form.useForm<AddSymbolFormFields>();
  const { currentPortfolio, addStocks, isAddingStock } = usePortfoliosContext();

  const { data: searchResults, isLoading: isSearching } =
    useSearchStocks(searchValue);

  const stocks = searchResults?.data || [];

  const autocompleteOptions = stocks.slice(0, 5).map((stock) => ({
    value: stock.symbol,
    label: (
      <div className={styles["search-result-item"]}>
        <div className={styles["stock-info"]}>
          <span className={styles["stock-symbol"]}>{stock.symbol}</span>
          <span className={styles["stock-name"]}>{stock.name}</span>
        </div>
        <span className={styles["stock-exchange"]}>{stock.exchange}</span>
      </div>
    ),
  }));

  const handleStockSelect = (symbol: string) => {
    const stock = stocks.find((s) => s.symbol === symbol);
    if (stock) {
      setSelectedStock(stock);
      form.setFieldValue("symbol", stock.symbol);
    }
    setSearchValue("");
  };

  const handleClearStock = () => {
    setSelectedStock(null);
    form.setFieldValue("symbol", undefined);
    setSearchValue("");
  };

  const handleAddSymbols = async () => {
    try {
      await form.validateFields();
      if (!currentPortfolio) {
        message.warning("Please select a portfolio first.");
        return;
      }

      const quantity = form.getFieldValue("quantity");
      const symbol = form.getFieldValue("symbol");
      if (!symbol || !selectedStock) {
        message.warning("Please select a stock to add.");
        return;
      }

      const stocksToAdd = [
        {
          ticker: selectedStock.symbol,
          quantity,
        },
      ];

      await addStocks(stocksToAdd);
      setIsAddSymbolModalOpen(false);
      setSelectedStock(null);
      setSearchValue("");
      form.resetFields();
    } catch {
      // Do not close modal or clear state if form is not valid
    }
  };

  const handleCancel = () => {
    setIsAddSymbolModalOpen(false);
    setSelectedStock(null);
    setSearchValue("");
    form.resetFields();
  };

  return (
    <BaseModal
      open={isAddSymbolModalOpen}
      onCancel={handleCancel}
      width={400}
      title="Add Stocks to Follow"
      subtitle="Please add stocks for portfolio"
      icon={<BriefCaseIcon />}
      footer={
        <>
          <Button onClick={handleCancel} className={styles["cancel-button"]}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleAddSymbols}
            className={styles["done-button"]}
            disabled={!selectedStock || isAddingStock || !currentPortfolio}
            loading={isAddingStock}
          >
            Done
          </Button>
        </>
      }
    >
      <div className={styles["modal-content-wrapper"]}>
        {/* Search Input */}
        <div className={styles["search-container"]}>
          <Form
            form={form}
            layout="vertical"
            className={styles["add-symbol-form"]}
            initialValues={{ quantity: undefined, symbol: undefined }}
          >
            <Form.Item
              label="Stock"
              name="symbol"
              rules={[{ required: true, message: "Stock is required" }]}
              validateTrigger={["onChange", "onBlur"]}
            >
              <AutoComplete
                options={autocompleteOptions}
                onSearch={(value) => {
                  setSearchValue(value);
                  if (!value) {
                    handleClearStock();
                  }
                }}
                onSelect={(value) => handleStockSelect(value)}
                value={
                  selectedStock
                    ? `${selectedStock.symbol} - ${selectedStock.name}`
                    : searchValue
                }
                style={{ width: "100%" }}
                notFoundContent={
                  searchValue.length > 0 && !isSearching
                    ? "No stocks found"
                    : isSearching
                    ? "Searching..."
                    : null
                }
                filterOption={false}
                allowClear
                onClear={handleClearStock}
                disabled={!!selectedStock}
              >
                <Input
                  placeholder="Search stocks"
                  prefix={isSearching ? <Spin size="small" /> : <SearchIcon />}
                  disabled={!!selectedStock}
                />
              </AutoComplete>
            </Form.Item>
            {selectedStock && (
              <div className={styles["selected-stocks"]}>
                <Space wrap className={styles["tags-container"]}>
                  {selectedStock.symbol} - {selectedStock.name}
                  <Button
                    type="text"
                    size="small"
                    className={styles["stock-tag-close"]}
                    onClick={handleClearStock}
                  >
                    ×
                  </Button>
                </Space>
              </div>
            )}
            <Form.Item
              label="Quantity"
              name="quantity"
              rules={[
                { required: true, message: "Quantity is required" },
                {
                  type: "number",
                  min: 1,
                  message: "Quantity must be greater than 0",
                  transform: (value) => (value === "" ? undefined : value),
                },
              ]}
            >
              <InputNumber
                placeholder="Enter quantity"
                style={{ width: "100%" }}
                min={1}
                size="large"
                controls
              />
            </Form.Item>
          </Form>
        </div>
      </div>
    </BaseModal>
  );
};
