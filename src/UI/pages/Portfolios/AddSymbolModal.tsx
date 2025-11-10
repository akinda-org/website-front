import { Space, Tag, Form, InputNumber } from "antd";
import { useState } from "react";
import { useSearchStocks } from "../../../api/services/stock-analysis.hooks";
import type { StockSearchResult } from "../../../api/services/stock-analysis.type";
import { BriefCaseIcon, SearchIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import styles from "./AddSymbolModal.module.css";
import { Input } from "../../components/CustomAntdComponents/Input";

interface AddSymbolModalProps {
  isAddSymbolModalOpen: boolean;
  setIsAddSymbolModalOpen: (isOpen: boolean) => void;
}

interface AddSymbolFormFields {
  quantity: number;
}

export const AddSymbolModal = ({
  isAddSymbolModalOpen,
  setIsAddSymbolModalOpen,
}: AddSymbolModalProps) => {
  const [searchValue, setSearchValue] = useState<string>("");
  const [selectedStocks, setSelectedStocks] = useState<StockSearchResult[]>([]);
  const [form] = Form.useForm<AddSymbolFormFields>();

  const { data: searchResults, isLoading: isSearching } =
    useSearchStocks(searchValue);

  const stocks = searchResults?.data || [];

  const handleStockSelect = (stock: StockSearchResult) => {
    if (!selectedStocks.find((s) => s.symbol === stock.symbol)) {
      setSelectedStocks([...selectedStocks, stock]);
    }
    setSearchValue("");
  };

  const removeStock = (symbol: string) => {
    setSelectedStocks(selectedStocks.filter((s) => s.symbol !== symbol));
  };

  const handleAddSymbols = async () => {
    try {
      await form.validateFields();
      // Handle adding symbols and quantity here
      setIsAddSymbolModalOpen(false);
      setSelectedStocks([]);
      setSearchValue("");
      form.resetFields();
    } catch {
      // Do not close modal or clear state if form is not valid
    }
  };

  const handleCancel = () => {
    setIsAddSymbolModalOpen(false);
    setSelectedStocks([]);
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
            disabled={selectedStocks.length === 0}
          >
            Done
          </Button>
        </>
      }
    >
      <div className={styles["modal-content-wrapper"]}>
        {/* Search Input */}
        <div className={styles["search-container"]}>
          <Input
            placeholder="Search stocks"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            prefix={<SearchIcon />}
          />

          {/* Search Results Dropdown */}
          {searchValue && stocks.length > 0 && (
            <div className={styles["search-results"]}>
              {stocks.slice(0, 5).map((stock) => (
                <div
                  key={stock.symbol}
                  className={styles["search-result-item"]}
                  onClick={() => handleStockSelect(stock)}
                >
                  <div className={styles["stock-info"]}>
                    <span className={styles["stock-symbol"]}>
                      {stock.symbol}
                    </span>
                    <span className={styles["stock-name"]}>{stock.name}</span>
                  </div>
                  <span className={styles["stock-exchange"]}>
                    {stock.exchange}
                  </span>
                </div>
              ))}
            </div>
          )}

          {searchValue && isSearching && (
            <div className={styles["search-results"]}>
              <div className={styles["loading-text"]}>Searching...</div>
            </div>
          )}

          {searchValue && !isSearching && stocks.length === 0 && (
            <div className={styles["search-results"]}>
              <div className={styles["no-results"]}>No stocks found</div>
            </div>
          )}
        </div>

        {/* Selected Stocks Tags */}
        {selectedStocks.length > 0 && (
          <div className={styles["selected-stocks"]}>
            <Space wrap className={styles["tags-container"]}>
              {selectedStocks.map((stock) => (
                <Tag
                  key={stock.symbol}
                  closable
                  onClose={() => removeStock(stock.symbol)}
                  className={styles["stock-tag"]}
                >
                  {stock.symbol} - {stock.name}
                </Tag>
              ))}
            </Space>
          </div>
        )}

        {/* Quantity Form */}
        <Form
          form={form}
          layout="vertical"
          className={styles["add-symbol-form"]}
          initialValues={{ quantity: undefined }}
        >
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
    </BaseModal>
  );
};
