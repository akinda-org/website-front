import { CalendarOutlined, EditOutlined } from "@ant-design/icons";
import { App, Button, DatePicker, Form, Input, Modal, Tag } from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useUpdateStockAnalysis } from "../../../../../api/services/stock-analysis.hooks";
import type {
  StockAnalysis,
  UpdateStockAnalysisRequest,
} from "../../../../../api/services/stock-analysis.type";
import Select from "../../../../components/CustomAntdComponents/Select";
import {
  RESULT_OPTIONS,
  SIGNAL_DISPLAY_MAP,
  UPDATE_OPTIONS,
} from "../../constants";
import styles from "./StockAnalyticsEditModal.module.css";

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
  const [selectedStock, setSelectedStock] = useState<{
    ticket: string;
    company: string;
  } | null>(null);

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

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (!analysis?.id) {
        message.error("Stock analysis ID is missing");
        return;
      }

      // Map UPDATE_OPTIONS values to signal format
      // Update field values: "Hold", "Sell", "Strong Sell", "Buy"
      // Signal format: "strong-buy", "buy", "sell", "strong-sell"
      const updateToSignalMap: Record<string, string> = {
        Hold: analysis.signal, // Keep existing signal for Hold
        Buy: "buy",
        Sell: "sell",
        "Strong Sell": "strong-sell",
      };

      const updatedSignal =
        values.update && updateToSignalMap[values.update]
          ? updateToSignalMap[values.update]
          : analysis.signal;

      const updateData: UpdateStockAnalysisRequest = {
        id: analysis.id,
        body: analysis.body,
        category_id: analysis.category_id || "",
        given_by: analysis.given_by,
        signal: updatedSignal,
        ticket: analysis.ticket,
        title: analysis.title,
        url: analysis.url,
        result: values.result || analysis.result,
        updated_result: values.update,
      };

      await updateStockAnalysisMutation.mutateAsync({
        id: analysis.id,
        data: updateData,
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
    onCancel();
  };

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
            {/* Stock Input - Read Only */}
            <div className={styles["form-field"]}>
              <label className={styles["field-label"]}>Stock</label>
              <Form.Item name="ticket" style={{ margin: 0 }}>
                <Input
                  className={styles["form-input"]}
                  disabled
                  placeholder={
                    selectedStock
                      ? `${selectedStock.ticket} - ${selectedStock.company}`
                      : "Stock"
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
              <label className={styles["field-label"]}>Result</label>
              <div className={styles["input-row"]}>
                <Form.Item name="result" style={{ margin: 0, flex: 1 }}>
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
