import { Spin } from "antd";
import React from "react";
import { useTranslation } from "react-i18next";
import { LinkIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./ConnectBrokerModal.module.css";

export const ConnectBrokerModal: React.FC = () => {
  const { t } = useTranslation();
  const {
    isConnectBrokerModalOpen,
    closeConnectBrokerModal,
    connectBrokerUrl,
    isConnectingBroker,
  } = usePortfoliosContext();

  return (
    <BaseModal
      open={isConnectBrokerModalOpen}
      onCancel={closeConnectBrokerModal}
      width={960}
      title={t("pages.portfolios.connectBroker.title")}
      subtitle={t("pages.portfolios.connectBroker.subtitle")}
      icon={<LinkIcon />}
      loading={isConnectingBroker}
    >
      <div className={styles.wrapper}>
        {connectBrokerUrl ? (
          <iframe
            title={t("pages.portfolios.connectBroker.iframeTitle")}
            src={connectBrokerUrl}
            className={styles.iframe}
          />
        ) : (
          <div className={styles.loadingState}>
            <Spin size="large" />
            <p className={styles.loadingText}>
              {t("pages.portfolios.connectBroker.preparing")}
            </p>
          </div>
        )}
      </div>
    </BaseModal>
  );
};
