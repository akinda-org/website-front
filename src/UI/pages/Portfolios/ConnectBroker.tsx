import { useQueryClient } from "@tanstack/react-query";
import { App } from "antd";
import React from "react";
import type { ErrorData } from "snaptrade-react";
import { SnapTradeReact } from "snaptrade-react";
import { financialIntegrationKeys } from "../../../api/services/financial-integration.hooks";
import { usePortfoliosContext } from "./Portfolios.context";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { LinkIcon } from "../../../assets/icons";

export const ConnectBroker: React.FC = () => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const {
    isConnectBrokerModalOpen,
    closeConnectBrokerModal,
    connectBrokerUrl,
    isConnectBroker402,
  } = usePortfoliosContext();

  const handleSnapTradeSuccess = React.useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: financialIntegrationKeys.snaptradeAccounts(),
    });
    message.success("Broker connected successfully.");
    closeConnectBrokerModal();
  }, [closeConnectBrokerModal, message, queryClient]);

  const handleSnapTradeError = React.useCallback(
    (data: ErrorData) => {
      message.error(data.detail ?? "Failed to connect broker.");
    },
    [message],
  );

  const handleSnapTradeExit = React.useCallback(() => {
    closeConnectBrokerModal();
  }, [closeConnectBrokerModal]);

  if (!isConnectBrokerModalOpen) {
    return null;
  }

  if (isConnectBroker402) {
    return (
      <BaseModal
        open={isConnectBrokerModalOpen}
        onCancel={closeConnectBrokerModal}
        width={960}
        title="Connect Broker"
        subtitle="Securely connect your brokerage account using SnapTrade."
        icon={<LinkIcon />}
      >
        <LockDisplay status={402} height="360px" />
      </BaseModal>
    );
  }

  if (!connectBrokerUrl) {
    return null;
  }

  return (
    <SnapTradeReact
      loginLink={connectBrokerUrl}
      isOpen={isConnectBrokerModalOpen}
      close={closeConnectBrokerModal}
      onSuccess={handleSnapTradeSuccess}
      onError={handleSnapTradeError}
      onExit={handleSnapTradeExit}
      contentLabel="Connect broker via SnapTrade"
      style={{
        overlay: {
          zIndex: 1100,
        },
      }}
    />
  );
};
