import { Modal, Input, Button } from "antd";
import { SearchOutlined, CloseOutlined, TagOutlined } from "@ant-design/icons";
import styles from "./AddHalalStockModal.module.css";

interface AddHalalStockModalProps {
  open: boolean;
  onCancel: () => void;
  onDone: () => void;
}

export const AddHalalStockModal = ({
  open,
  onCancel,
  onDone,
}: AddHalalStockModalProps) => {
  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      width={480}
      centered
      className="add-halal-stock-modal"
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
              <TagOutlined className={styles["tag-icon"]} />
            </div>
            <h3 className={styles["modal-title"]}>Add Halal Stock</h3>
          </div>
        </div>

        {/* Body */}
        <div className={styles["modal-body"]}>
          <div className={styles["search-container"]}>
            <Input
              placeholder="Search for stock"
              prefix={<SearchOutlined className={styles["search-icon"]} />}
              suffix={
                <div className={styles["shortcut-indicator"]}>
                  <span>⌘K</span>
                </div>
              }
              className={styles["search-input"]}
            />
          </div>
        </div>

        {/* Footer */}
        <div className={styles["modal-footer"]}>
          <Button onClick={onCancel} className={styles["cancel-button"]}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={onDone}
            className={styles["done-button"]}
          >
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
};
