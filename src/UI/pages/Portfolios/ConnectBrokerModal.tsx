import { Spin } from "antd";
import React from "react";
import { LinkIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./ConnectBrokerModal.module.css";

export const ConnectBrokerModal: React.FC = () => {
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
      title="Connect Broker"
      subtitle="Securely connect your brokerage account using SnapTrade."
      icon={<LinkIcon />}
      loading={isConnectingBroker}
    >
      <div className={styles.wrapper}>
        {connectBrokerUrl ? (
          <iframe
            title="Connect broker"
            src={connectBrokerUrl}
            className={styles.iframe}
          />
        ) : (
          <div className={styles.loadingState}>
            <Spin size="large" />
            <p className={styles.loadingText}>
              Preparing secure broker connection...
            </p>
          </div>
        )}
      </div>
    </BaseModal>
  );
};
