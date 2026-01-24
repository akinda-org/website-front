import type React from "react";
import { SettingOutlined } from "@ant-design/icons";
import styles from "../SubscriptionMatrix.module.css";

interface SettingsHexButtonProps {
  onClick: () => void;
  ariaLabel: string;
}

export const SettingsHexButton: React.FC<SettingsHexButtonProps> = ({
  onClick,
  ariaLabel,
}) => {
  return (
    <button
      type="button"
      className={styles.settingsHexButton}
      aria-label={ariaLabel}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClick();
      }}
    >
      <SettingOutlined />
    </button>
  );
};


