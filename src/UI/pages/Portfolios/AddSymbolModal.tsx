import { AutoComplete, Form, Spin, message } from "antd";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchStocks } from "../../../api/services/stock-analysis.hooks";
import type { StockSearchResult } from "../../../api/services/stock-analysis.type";
import { BigFolderIcon, SearchIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import { Tag } from "../../components/Tag/Tag";
import styles from "./AddSymbolModal.module.css";
import { usePortfoliosContext } from "./Portfolios.context";
import { InputNumber } from "../../components/CustomAntdComponents/InputNumber";
import { is402Error } from "../../../api/utils/error.utils";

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
  const { t } = useTranslation();
  const [searchValue, setSearchValue] = useState<string>("");
  const [isAddStockLimit402, setIsAddStockLimit402] = useState(false);
  const [selectedStock, setSelectedStock] = useState<StockSearchResult | null>(
    null,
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
        message.warning(
          t("pages.portfolios.addSymbolModal.selectPortfolioFirst"),
        );
        return;
      }

      const quantity = form.getFieldValue("quantity");
      const symbol = form.getFieldValue("symbol");
      if (!symbol || !selectedStock) {
        message.warning(t("pages.portfolios.addSymbolModal.selectStockFirst"));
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
    } catch (error) {
      if (is402Error(error)) {
        setIsAddStockLimit402(true);
        return;
      }
    }
  };

  const handleCancel = () => {
    setIsAddStockLimit402(false);
    setIsAddSymbolModalOpen(false);
    setSelectedStock(null);
    setSearchValue("");
    form.resetFields();
  };

  useEffect(() => {
    if (isAddSymbolModalOpen) {
      setIsAddStockLimit402(false);
    }
  }, [isAddSymbolModalOpen]);

  return (
    <BaseModal
      open={isAddSymbolModalOpen}
      onCancel={handleCancel}
      width={400}
      title={t("pages.portfolios.addSymbolModal.title")}
      subtitle={t("pages.portfolios.addSymbolModal.subtitle")}
      icon={<BigFolderIcon />}
      iconWithBorder={false}
      footer={
        isAddStockLimit402 ? undefined : (
          <div className={styles["footer-stacked"]}>
            <Button
              type="primary"
              onClick={handleAddSymbols}
              className={styles["add-button"]}
              disabled={!selectedStock || isAddingStock || !currentPortfolio}
              loading={isAddingStock}
              block
            >
              Add Stocks
            </Button>
            <Button
              onClick={handleCancel}
              className={styles["cancel-button"]}
              block
            >
              Cancel
            </Button>
          </div>
        )
      }
    >
      <div className={styles["modal-content-wrapper"]}>
        {/* Search Input */}
        <Form
          form={form}
          layout="vertical"
          className={styles["add-symbol-form"]}
          initialValues={{ quantity: undefined, symbol: undefined }}
        >
          <Form.Item
            label={t("pages.portfolios.addSymbolModal.stock")}
            name="symbol"
            rules={[{ required: true, message: "" }]}
            messageVariables={{}}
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
                  ? t("pages.portfolios.addSymbolModal.noStocksFound")
                  : isSearching
                    ? t("pages.portfolios.addSymbolModal.searching")
                    : null
              }
              filterOption={false}
              allowClear
              onClear={handleClearStock}
              disabled={!!selectedStock}
            >
              <Input
                placeholder={t(
                  "pages.portfolios.addSymbolModal.searchPlaceholder",
                )}
                prefix={isSearching ? <Spin size="small" /> : <SearchIcon />}
                disabled={!!selectedStock}
              />
            </AutoComplete>
          </Form.Item>
          {selectedStock && (
            <Tag closable onClose={handleClearStock} color="blue">
              {selectedStock.symbol} - {selectedStock.name}
            </Tag>
          )}
          <Form.Item
            label={t("pages.portfolios.addSymbolModal.quantity")}
            name="quantity"
            rules={[
              { required: true, message: "" },
              {
                type: "number",
                min: 0.01,
                message: "",
                transform: (value) => (value === "" ? undefined : value),
              },
            ]}
          >
            <InputNumber
              placeholder={t("pages.portfolios.addSymbolModal.enterQuantity")}
              style={{ width: "100%" }}
              min={0.01}
              step={0.1}
              size="large"
              controls
            />
          </Form.Item>
        </Form>
      </div>
    </BaseModal>
  );
};
