import { App, Spin } from "antd";
import { useQueryClient } from "@tanstack/react-query";
import React from "react";
import { useTranslation } from "react-i18next";
import type { ErrorData } from "snaptrade-react";
import { useWindowMessage } from "snaptrade-react";
import { CheckCircleIcon, LinkIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { financialIntegrationKeys } from "../../../api/services/financial-integration.hooks";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./ConnectBrokerModal.module.css";

type ConnectBrokerStage = "connecting" | "syncPending";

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

  // Track whether SnapTrade has already reported a successful connection.
  // While in "syncPending" we keep the modal open and show an explanation
  // that the broker may take up to 2 business days to deliver holdings.
  const [stage, setStage] = React.useState<ConnectBrokerStage>("connecting");

  // When the modal closes, reset the stage so the next open starts clean.
  React.useEffect(() => {
    if (!isConnectBrokerModalOpen) {
      setStage("connecting");
    }
  }, [isConnectBrokerModalOpen]);

  const handleSuccess = React.useCallback(() => {
    // Refresh accounts and any cached holdings so the page reflects the new
    // broker as soon as the user clicks Done (or even sooner, if backend
    // already delivered data).
    void queryClient.invalidateQueries({
      queryKey: financialIntegrationKeys.snaptradeAccounts(),
    });
    void queryClient.invalidateQueries({
      queryKey: [
        ...financialIntegrationKeys.all,
        "snaptrade-account-holdings",
      ],
    });

    // Replace the SnapTrade iframe with our own "Connection accepted"
    // screen so the user is told upfront that holdings may not appear
    // immediately. The previous behaviour (a transient success toast that
    // disappeared in 3s) hid this critical caveat.
    setStage("syncPending");
  }, [queryClient]);

  const handleError = React.useCallback(
    (data: ErrorData) => {
      message.error(
        data.detail ?? t("pages.portfolios.connectBroker.errorMessage"),
      );
    },
    [message, t],
  );

  // The SnapTrade iframe drives the in-modal "Done" / "X" controls via
  // window.postMessage. Without this listener those controls do nothing in
  // the host app.
  useWindowMessage({
    handleSuccess,
    handleError,
    handleExit: closeConnectBrokerModal,
    close: closeConnectBrokerModal,
  });

  const handleDone = React.useCallback(() => {
    message.success(t("pages.portfolios.connectBroker.successMessage"));
    closeConnectBrokerModal();
  }, [closeConnectBrokerModal, message, t]);

  const showSyncPending = stage === "syncPending";

  return (
    <BaseModal
      open={isConnectBrokerModalOpen}
      onCancel={showSyncPending ? handleDone : closeConnectBrokerModal}
      width={960}
      title={t("pages.portfolios.connectBroker.title")}
      subtitle={t("pages.portfolios.connectBroker.subtitle")}
      icon={<LinkIcon />}
      loading={isConnectingBroker}
    >
      <div className={styles.wrapper}>
        {showSyncPending ? (
          <div
            className={styles.syncPending}
            role="status"
            aria-live="polite"
          >
            <div className={styles.syncIconWrap}>
              <CheckCircleIcon />
            </div>
            <div className={styles.syncTextBlock}>
              <h3 className={styles.syncTitle}>
                {t("pages.portfolios.connectBroker.syncPending.title")}
              </h3>
              <p className={styles.syncDescription}>
                {t("pages.portfolios.connectBroker.syncPending.description")}
              </p>
            </div>
            <div className={styles.syncActions}>
              <Button
                type="primary"
                size="large"
                className={styles.syncDoneButton}
                onClick={handleDone}
              >
                {t("pages.portfolios.connectBroker.syncPending.done")}
              </Button>
            </div>
          </div>
        ) : connectBrokerUrl ? (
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
