import { ReloadOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import styles from "./BrokerSyncingState.module.css";

interface BrokerSyncingStateProps {
  brokerName?: string;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

/**
 * Empty state shown while a freshly-connected broker account is still
 * syncing holdings. Replaces the generic "Add your first symbol" empty
 * state for broker (read-only) accounts, where adding stocks doesn't make
 * sense and the real cause of an empty list is a pending sync (which can
 * take up to 2 business days for Interactive Brokers).
 */
export const BrokerSyncingState: React.FC<BrokerSyncingStateProps> = ({
  brokerName,
  onRefresh,
  isRefreshing,
}) => {
  const { t } = useTranslation();
  const description = brokerName
    ? t("pages.portfolios.brokerSyncing.descriptionWithBroker", { brokerName })
    : t("pages.portfolios.brokerSyncing.description");

  return (
    <section
      className={styles.section}
      aria-label={t("pages.portfolios.brokerSyncing.ariaLabel")}
    >
      <div className={styles.card}>
        <div className={styles.inner}>
          <img
            className={styles.pattern}
            src="/portfolios-empty-state/bg-pattern.png"
            alt=""
            width={640}
            height={640}
            decoding="async"
          />
          <div className={styles.foreground}>
            <Flex vertical align="center" gap={16}>
              <div className={styles.iconWrap}>
                <ReloadOutlined spin={isRefreshing} />
              </div>
              <div className={styles.textBlock}>
                <p className={styles.title}>
                  {t("pages.portfolios.brokerSyncing.title")}
                </p>
                <p className={styles.description}>{description}</p>
              </div>
            </Flex>
            <div className={styles.actions}>
              <Button
                size="large"
                type="primary"
                icon={<ReloadOutlined spin={isRefreshing} />}
                className={styles.refreshButton}
                onClick={onRefresh}
                loading={isRefreshing}
              >
                {t("pages.portfolios.brokerSyncing.refresh")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
