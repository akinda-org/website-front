import { Modal, Button, DatePicker, Tag } from "antd";
import { EditOutlined, CalendarOutlined } from "@ant-design/icons";
import Select from "../../../../components/CustomAntdComponents/Select";
import styles from "./StockAnalyticsEditModal.module.css";
import dayjs from "dayjs";

interface StockAnalyticsEditModalProps {
  open: boolean;
  onCancel: () => void;
  onSave: () => void;
}

export const StockAnalyticsEditModal = ({
  open,
  onCancel,
  onSave,
}: StockAnalyticsEditModalProps) => {
  return (
    <Modal
      open={open}
      onCancel={onCancel}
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
          {/* Stock Input */}
          <div className={styles["form-field"]}>
            <label className={styles["field-label"]}>
              Stock <span className={styles["required"]}>*</span>
            </label>
            <Select
              placeholder="Select stock"
              defaultValue="AMZN"
              className={styles["form-input"]}
            >
              <Select.Option value="AMZN">AMZN (Amazon Inc.)</Select.Option>
              <Select.Option value="AAPL">AAPL (Apple Inc.)</Select.Option>
              <Select.Option value="GOOGL">GOOGL (Alphabet Inc.)</Select.Option>
            </Select>
          </div>

          {/* Signal Display */}
          <div className={styles["form-field"]}>
            <label className={styles["field-label"]}>Signal:</label>
            <Tag className={styles["signal-tag"]}>Strong Buy</Tag>
          </div>

          {/* Update Input */}
          <div className={styles["form-field"]}>
            <label className={styles["field-label"]}>
              Update <span className={styles["required"]}>*</span>
            </label>
            <div className={styles["input-row"]}>
              <Select
                placeholder="Select update"
                className={styles["form-input"]}
              >
                <Select.Option value="quarterly">
                  Quarterly Update
                </Select.Option>
                <Select.Option value="annual">Annual Update</Select.Option>
                <Select.Option value="special">Special Update</Select.Option>
              </Select>
              <DatePicker
                placeholder="Select date"
                defaultValue={dayjs("2025-01-10")}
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
              <Select
                placeholder="Select result"
                className={styles["form-input"]}
              >
                <Select.Option value="positive">Positive</Select.Option>
                <Select.Option value="negative">Negative</Select.Option>
                <Select.Option value="neutral">Neutral</Select.Option>
              </Select>
              <DatePicker
                placeholder="Select date"
                defaultValue={dayjs("2025-03-10")}
                suffixIcon={<CalendarOutlined />}
                className={styles["date-picker"]}
                format="MMM DD, YYYY"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={styles["modal-footer"]}>
          <Button onClick={onCancel} className={styles["cancel-button"]}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={onSave}
            className={styles["save-button"]}
          >
            Save changes
          </Button>
        </div>
      </div>
    </Modal>
  );
};
