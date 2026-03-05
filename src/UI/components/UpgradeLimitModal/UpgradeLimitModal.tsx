import { LockOutlined } from "@ant-design/icons";
import React from "react";
import { useNavigate } from "react-router-dom";
import { BaseModal } from "../CustomAntdComponents/BaseModal";
import { Button } from "../CustomAntdComponents/Button";
import { LOCK_DISPLAY_402 } from "../LockDisplay/LockDisplay";
import { Paths } from "../../../router/paths";
import styles from "./UpgradeLimitModal.module.css";

interface UpgradeLimitModalProps {
  open: boolean;
  onClose: () => void;
}

export const UpgradeLimitModal: React.FC<UpgradeLimitModalProps> = ({
  open,
  onClose,
}) => {
  const navigate = useNavigate();

  const handleUpgradeClick = () => {
    onClose();
    navigate(Paths.SUBSCRIPTIONS);
  };

  return (
    <BaseModal
      open={open}
      onCancel={onClose}
      width={400}
      title={LOCK_DISPLAY_402.text}
      icon={<LockOutlined className={styles.icon} />}
      iconWithBorder
      footer={
        <>
          <Button onClick={onClose} className={styles["cancel-button"]}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleUpgradeClick}
            className={styles["upgrade-button"]}
          >
            {LOCK_DISPLAY_402.buttonText}
          </Button>
        </>
      }
    >
      <div />
    </BaseModal>
  );
};
