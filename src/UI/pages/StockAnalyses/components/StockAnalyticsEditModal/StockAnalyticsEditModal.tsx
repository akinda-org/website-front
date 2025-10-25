import { Modal, Button, DatePicker, Form, App, Tag } from "antd";
import { EditOutlined, CalendarOutlined } from "@ant-design/icons";
import Select from "../../../../components/CustomAntdComponents/Select";
import styles from "./StockAnalyticsEditModal.module.css";
import dayjs from "dayjs";
import { useState, useEffect, useMemo } from "react";
import {
  useSearchStocks,
  useUpdateStockAnalysis,
} from "../../../../../api/services/stock-analysis.hooks";
import {
  SIGNAL_OPTIONS,
  UPDATE_OPTIONS,
  RESULT_OPTIONS,
  SIGNAL_DISPLAY_MAP,
} from "../../constants";
import type { StockAnalysis } from "../../../../../api/services/stock-analysis.type";

interface StockAnalyticsEditModalProps {
  open: boolean;
  onCancel: () => void;
  onSave: () => void;
  analysis?: StockAnalysis | null;
}

export const StockAnalyticsEditModal = ({
  open,
  onCancel,
  onSave,
  analysis,
}: StockAnalyticsEditModalProps) => {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [stockSearchQuery, setStockSearchQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<{
    ticket: string;
    company: string;
  } | null>(null);

  const { data: searchResults, isLoading: isSearching } =
    useSearchStocks(stockSearchQuery);

  const updateStockAnalysisMutation = useUpdateStockAnalysis();

  // Set initial form values when analysis changes
  useEffect(() => {
    if (analysis && open) {
      form.setFieldsValue({
        ticket: analysis.ticket,
        signal: analysis.signal,
        update: analysis.signal, // Using signal as update for now
        result: analysis.result,
      });
      setSelectedStock({
        ticket: analysis.ticket,
        company: analysis.company,
      });
    }
  }, [analysis, open, form]);

  const handleStockSearch = (value: string) => {
    setStockSearchQuery(value);
  };

  const handleStockSelect = (value: string) => {
    const selected = searchResults?.data.find(
      (stock) => stock.symbol === value
    );
    if (selected) {
      setSelectedStock({
        ticket: selected.symbol,
        company: selected.name,
      });
      form.setFieldValue("ticket", selected.symbol);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (!analysis?.id) {
        message.error("Stock analysis ID is missing");
        return;
      }

      await updateStockAnalysisMutation.mutateAsync({
        id: analysis.id,
        data: {
          id: analysis.id,
          ticket: values.ticket || analysis.ticket,
          signal: analysis.signal, // Keep existing signal
          result: values.result || analysis.result,
          category_id: analysis.category_id || "",
        },
      });

      message.success("Stock analysis updated successfully");
      form.resetFields();
      setSelectedStock(null);
      onSave();
    } catch (error) {
      console.error("Error updating stock analysis:", error);
      message.error("Failed to update stock analysis");
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setSelectedStock(null);
    setStockSearchQuery("");
    onCancel();
  };

  // Generate select options from search results
  const stockOptions = useMemo(() => {
    if (!searchResults?.data) return [];

    return searchResults.data.map((stock) => ({
      value: stock.symbol,
      label: `${stock.symbol} - ${stock.name}`,
    }));
  }, [searchResults]);

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      width={600}
      centered
      className="stock-analytics-edit-modal"
      styles={{
        body: { padding: 0 },
        content: { borderRadius: 12 },
      }}
    >
      <div className={styles["modal-content"]}>
        {/* Header */}
        <div className={styles["modal-header"]}>
          <div className={styles["header-left"]}>
            <div className={styles["icon-container"]}>
              <EditOutlined className={styles["edit-icon"]} />
            </div>
            <div className={styles["title-section"]}>
              <h3 className={styles["modal-title"]}>Stock analytics edit</h3>
              <p className={styles["modal-subtitle"]}>
                Edit your stock analytics details.
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className={styles["modal-body"]}>
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            {/* Stock Input */}
            <div className={styles["form-field"]}>
              <label className={styles["field-label"]}>
                Stock <span className={styles["required"]}>*</span>
              </label>
              <Form.Item
                name="ticket"
                rules={[{ required: true, message: "Please select a stock" }]}
                style={{ margin: 0 }}
              >
                <Select
                  showSearch
                  placeholder={
                    selectedStock
                      ? `${selectedStock.ticket} - ${selectedStock.company}`
                      : "Search and select stock"
                  }
                  className={styles["form-input"]}
                  onSearch={handleStockSearch}
                  onChange={handleStockSelect}
                  loading={isSearching}
                  filterOption={false}
                  options={stockOptions}
                  notFoundContent={
                    isSearching ? "Searching..." : "No stocks found"
                  }
                />
              </Form.Item>
            </div>

            {/* Signal Display */}
            <div className={styles["form-field"]}>
              <label className={styles["field-label"]}>Signal:</label>
              <Form.Item name="signal" style={{ margin: 0 }}>
                <Tag className={styles["signal-tag"]}>
                  {analysis?.signal
                    ? SIGNAL_DISPLAY_MAP[analysis.signal] || analysis.signal
                    : "Strong Buy"}
                </Tag>
              </Form.Item>
            </div>

            {/* Update Input */}
            <div className={styles["form-field"]}>
              <label className={styles["field-label"]}>
                Update <span className={styles["required"]}>*</span>
              </label>
              <div className={styles["input-row"]}>
                <Form.Item
                  name="update"
                  rules={[
                    { required: true, message: "Please select an update" },
                  ]}
                  style={{ margin: 0, flex: 1 }}
                >
                  <Select
                    className={styles["form-input"]}
                    options={UPDATE_OPTIONS}
                    placeholder="Select update"
                  />
                </Form.Item>
                <DatePicker
                  placeholder="Select date"
                  defaultValue={dayjs()}
                  suffixIcon={<CalendarOutlined />}
                  className={styles["date-picker"]}
                  format="MMM DD, YYYY"
                />
              </div>
            </div>

            {/* Result Input */}
            <div className={styles["form-field"]}>
              <label className={styles["field-label"]}>
                Result <span className={styles["required"]}>*</span>
              </label>
              <div className={styles["input-row"]}>
                <Form.Item
                  name="result"
                  rules={[
                    { required: true, message: "Please select a result" },
                  ]}
                  style={{ margin: 0, flex: 1 }}
                >
                  <Select
                    className={styles["form-input"]}
                    options={RESULT_OPTIONS}
                    placeholder="Select result"
                  />
                </Form.Item>
                <DatePicker
                  placeholder="Select date"
                  defaultValue={dayjs()}
                  suffixIcon={<CalendarOutlined />}
                  className={styles["date-picker"]}
                  format="MMM DD, YYYY"
                />
              </div>
            </div>
          </Form>
        </div>

        {/* Footer */}
        <div className={styles["modal-footer"]}>
          <Button
            onClick={handleCancel}
            className={styles["cancel-button"]}
            disabled={updateStockAnalysisMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleSubmit}
            className={styles["save-button"]}
            loading={updateStockAnalysisMutation.isPending}
          >
            Save changes
          </Button>
        </div>
      </div>
    </Modal>
  );
};
