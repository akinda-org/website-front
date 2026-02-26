import { useState, useEffect, useRef } from "react";
import { Switch, Space } from "antd";
import { InputNumber } from "../../../components/CustomAntdComponents/InputNumber";
import { Select } from "../../../components/CustomAntdComponents/Select";
import { booleanOptions } from "../constants";
import styles from "../SubscriptionMatrix.module.css";

interface InlineEditCellProps {
  value: string;
  featureType?: string;
  onSave: (value: string) => void;
  onCancel: () => void;
}

export const InlineEditCell: React.FC<InlineEditCellProps> = ({
  value,
  featureType = "text",
  onSave,
  onCancel,
}) => {
  const [editValue, setEditValue] = useState(value);
  const [isUnlimited, setIsUnlimited] = useState(
    value.toLowerCase() === "unlimited"
  );
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (featureType === "text" && inputRef.current) {
      inputRef.current.focus();
    }
  }, [featureType]);

  const handleSave = () => {
    onSave(editValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      onCancel();
    }
  };

  switch (featureType) {
    case "boolean":
      return (
        <Select
          value={editValue}
          onChange={(val) => {
            setEditValue(val);
            setTimeout(() => onSave(val), 100);
          }}
          options={booleanOptions}
          style={{ width: "100%" }}
          autoFocus
          open={true}
        />
      );

    case "quota":
    case "limit":
      return (
        <div
          style={{ width: "100%", display: "flex", flexDirection: "column", gap: 6 }}
          onClick={(e) => e.stopPropagation()}
        >
          <Space size={8} align="center">
            <Switch
              size="small"
              checked={isUnlimited}
              onChange={(checked) => {
                setIsUnlimited(checked);
                if (checked) {
                  setEditValue("unlimited");
                  setTimeout(() => onSave("unlimited"), 100);
                } else {
                  setEditValue("0");
                }
              }}
            />
            <span style={{ fontSize: 12, color: "#717680" }}>Unlimited</span>
          </Space>
          {!isUnlimited && (
            <InputNumber
              size="large"
              value={parseFloat(editValue) || 0}
              onChange={(val) => setEditValue(String(val ?? 0))}
              onBlur={handleSave}
              onPressEnter={handleSave}
              style={{ width: "100%" }}
              min={0}
              autoFocus
            />
          )}
        </div>
      );

    case "text":
    default:
      return (
        <input
          ref={inputRef}
          type="text"
          className={styles.editInput}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          autoFocus
        />
      );
  }
};
