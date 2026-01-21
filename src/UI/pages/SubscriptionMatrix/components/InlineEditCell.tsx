import { useState, useEffect, useRef } from "react";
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
  const inputRef = useRef<HTMLInputElement>(null);
  const selectRef = useRef<any>(null);

  useEffect(() => {
    // Focus input on mount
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

  // Render based on feature type
  switch (featureType) {
    case "boolean":
      return (
        <Select
          ref={selectRef}
          value={editValue}
          onChange={(val) => {
            setEditValue(val);
            // Auto-save on select
            setTimeout(() => onSave(val), 100);
          }}
          options={booleanOptions}
          style={{ width: "100%" }}
          autoFocus
          open={true}
        />
      );

    case "number":
      return (
        <InputNumber
          value={parseFloat(editValue) || 0}
          onChange={(val) => setEditValue(String(val || 0))}
          onBlur={handleSave}
          onPressEnter={handleSave}
          style={{ width: "100%" }}
          min={0}
          autoFocus
        />
      );

    case "limit":
      // Check if it's "Unlimited"
      const isUnlimited = editValue.toLowerCase() === "unlimited";
      return (
        <div style={{ width: "100%" }}>
          {isUnlimited ? (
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
          ) : (
            <InputNumber
              value={parseFloat(editValue) || 0}
              onChange={(val) => setEditValue(String(val || 0))}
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

