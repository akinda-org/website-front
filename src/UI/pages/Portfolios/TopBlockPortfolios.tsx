import { Edit2Icon, ShareIcon, TrashtIcon } from "../../../assets/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import { DownOutlined, PlusOutlined } from "@ant-design/icons";
import React, { useState } from "react";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./TopBlockPortfolios.module.css";
import { PortfolioSelect } from "./components/PortfolioSelect";
import { CreateModal } from "./CreateModal";
import { DeletePortfolioModal } from "./DeletePortfolioModal";
import { SharePortfolioModal } from "./SharePortfolioModal";
import { useTranslation } from "react-i18next";

interface TopBlockPortfoliosProps {
  onAddSymbol: () => void;
}

export const TopBlockPortfolios: React.FC<TopBlockPortfoliosProps> = ({
  onAddSymbol,
}) => {
  const { t } = useTranslation();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isPortfolioSelectOpen, setIsPortfolioSelectOpen] = useState(false);
  const dropdownTriggerRef = React.useRef<HTMLDivElement | null>(null);
  const {
    openUpdateModal,
    openDeleteModal,
    currentPortfolio,
    currentSelectionName,
    currentSelectionBadge,
    activeSelectionType,
  } = usePortfoliosContext();

  const hasCurrentPortfolio = Boolean(currentPortfolio);
  const isBrokerAccountActive = activeSelectionType === "account";
  const currentPortfolioName =
    currentSelectionName ?? t("pages.portfolios.defaultPortfolioName");
  const showPortfolioActions = hasCurrentPortfolio && !isBrokerAccountActive;
  const isBrokerBadge = currentSelectionBadge === "Broker";

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <div className={styles.titleRow}>
          <div className={styles.titleLeft}>
            <span className={styles.titleText}>{currentPortfolioName}</span>
            {showPortfolioActions && currentSelectionBadge && (
              <span
                className={`${styles.badge} ${isBrokerBadge ? styles.accountBadge : styles.brokerBadge}`}
              >
                {currentSelectionBadge}
              </span>
            )}
          </div>
          <div ref={dropdownTriggerRef}>
            <Button
              type="default"
              size="small"
              className={styles.dropdownTrigger}
              onClick={() =>
                setIsPortfolioSelectOpen((prevIsOpen) => !prevIsOpen)
              }
            >
              <DownOutlined />
            </Button>
          </div>
          <div className={styles.hiddenSelectWrapper}>
            <PortfolioSelect
              className={styles.titleSelect}
              open={isPortfolioSelectOpen}
              onOpenChange={setIsPortfolioSelectOpen}
              triggerRef={dropdownTriggerRef}
            />
          </div>
          {currentSelectionBadge && (
            <span
              className={`${styles.badge} ${isBrokerBadge ? styles.accountBadge : styles.brokerBadge}`}
            >
              {currentSelectionBadge === "Broker"
                ? t("pages.portfolios.badgeBroker")
                : currentSelectionBadge}
            </span>
          )}
        </div>
        <p className={styles.subtitle}>{t("pages.portfolios.pageSubtitle")}</p>
      </div>
      <CreateModal />
      <DeletePortfolioModal />
      <div className={styles.rightSection}>
        {!isBrokerAccountActive && (
          <Button
            icon={<PlusOutlined />}
            size="large"
            type="primary"
            block
            onClick={onAddSymbol}
            disabled={!hasCurrentPortfolio}
          >
            {t("pages.portfolios.addSymbol")}
          </Button>
        )}
        <div className={styles.iconButtonsRow}>
          {!isBrokerAccountActive && (
            <Button
              icon={<ShareIcon />}
              size="large"
              className={styles.iconButton}
              onClick={() => setIsShareModalOpen(true)}
              disabled={!hasCurrentPortfolio}
            />
          )}
          {!isBrokerAccountActive && (
            <Button
              icon={<Edit2Icon />}
              onClick={() =>
                currentPortfolio && openUpdateModal(currentPortfolio)
              }
              size="large"
              className={styles.iconButton}
              disabled={!hasCurrentPortfolio}
            />
          )}
          <Button
            icon={<TrashtIcon />}
            onClick={() =>
              currentPortfolio && openDeleteModal(currentPortfolio)
            }
            size="large"
            danger
            className={`${styles.iconButton} ${styles.trashIcon}`}
            disabled={!hasCurrentPortfolio && !isBrokerAccountActive}
          />
        </div>
      </div>
      {!isBrokerAccountActive && (
        <SharePortfolioModal
          open={isShareModalOpen}
          onCancel={() => setIsShareModalOpen(false)}
        />
      )}
    </div>
  );
};
