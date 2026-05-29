import React from "react";
import { useTranslation } from "react-i18next";
import { SlashCircleIcon } from "../../../../assets/icons";
import { BaseModal } from "../../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../../components/CustomAntdComponents/Button";
import styles from "./CancelSubscriptionModal.module.css";

interface CancelSubscriptionModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

export const CancelSubscriptionModal: React.FC<CancelSubscriptionModalProps> = ({
  open,
  onCancel,
  onConfirm,
  loading = false,
}) => {
  const { t } = useTranslation();

  return (
    <BaseModal
      open={open}
      onCancel={onCancel}
      className={styles.modal}
      width={400}
      title={t("pages.subscriptions.cancelModal.title")}
      subtitle={t("pages.subscriptions.cancelModal.subtitle")}
      icon={
        <div className={styles.iconWrapper}>
          <SlashCircleIcon />
        </div>
      }
      iconWithBorder={false}
      loading={loading}
      footer={
        <>
          <Button
            onClick={onCancel}
            disabled={loading}
            className={styles.keepButton}
            block
          >
            {t("pages.subscriptions.cancelModal.keep")}
          </Button>
          <Button
            type="primary"
            onClick={onConfirm}
            loading={loading}
            className={styles.confirmButton}
            block
          >
            {t("pages.subscriptions.cancelModal.confirm")}
          </Button>
        </>
      }
    >
      <div />
    </BaseModal>
  );
};
