import { App, Spin } from "antd";
import { useQueryClient } from "@tanstack/react-query";
import React from "react";
import { useTranslation } from "react-i18next";
import type { ErrorData } from "snaptrade-react";
import { useWindowMessage } from "snaptrade-react";
import { LinkIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { financialIntegrationKeys } from "../../../api/services/financial-integration.hooks";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./ConnectBrokerModal.module.css";

export const ConnectBrokerModal: React.FC = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const {
    isConnectBrokerModalOpen,
    closeConnectBrokerModal,
    connectBrokerUrl,
    isConnectingBroker,
  } = usePortfoliosContext();

  // The SnapTrade iframe drives the in-modal "Done" / "X" controls via
  // window.postMessage. Without this listener those controls do nothing in
  // the host app — which was the reason the Connection Complete modal looked
  // frozen.
  useWindowMessage({
    handleSuccess: React.useCallback(() => {
      // Refresh the list of connected accounts and any cached broker
      // holdings so the user sees the imported portfolio immediately.
      void queryClient.invalidateQueries({
        queryKey: financialIntegrationKeys.snaptradeAccounts(),
      });
      void queryClient.invalidateQueries({
        queryKey: [
          ...financialIntegrationKeys.all,
          "snaptrade-account-holdings",
        ],
      });
      message.success(
        t("pages.portfolios.connectBroker.successMessage", {
          defaultValue: "Broker connected successfully.",
        }),
      );
      closeConnectBrokerModal();
    }, [closeConnectBrokerModal, message, queryClient, t]),
    handleError: React.useCallback(
      (data: ErrorData) => {
        message.error(
          data.detail ??
            t("pages.portfolios.connectBroker.errorMessage", {
              defaultValue: "Failed to connect broker.",
            }),
        );
      },
      [message, t],
    ),
    handleExit: closeConnectBrokerModal,
    close: closeConnectBrokerModal,
  });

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
