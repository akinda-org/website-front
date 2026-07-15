import { LockOutlined } from "@ant-design/icons";
import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { BaseModal } from "../CustomAntdComponents/BaseModal";
import { Button } from "../CustomAntdComponents/Button";
import { Paths } from "../../../router/paths";
import { useIsIOS } from "../../../hooks/useIsIOS";
import styles from "./UpgradeLimitModal.module.css";

interface UpgradeLimitModalProps {
  open: boolean;
  onClose: () => void;
}

export const UpgradeLimitModal: React.FC<UpgradeLimitModalProps> = ({
  open,
  onClose,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isIOS = useIsIOS();

  const handleUpgradeClick = () => {
    onClose();
    navigate(Paths.SUBSCRIPTIONS);
  };

  return (
    <BaseModal
      open={open}
      onCancel={onClose}
      width={400}
      title={t("pages.lockDisplay.upgradePrompt")}
      icon={<LockOutlined className={styles.icon} />}
      iconWithBorder
      footer={
        <>
          <Button onClick={onClose} className={styles["cancel-button"]}>
            {t("pages.lockDisplay.cancel")}
          </Button>
          {!isIOS && (
            <Button
              type="primary"
              onClick={handleUpgradeClick}
              className={styles["upgrade-button"]}
            >
              {t("pages.lockDisplay.upgradeButton")}
            </Button>
          )}
        </>
      }
    >
      <div />
    </BaseModal>
  );
};
