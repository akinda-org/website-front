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
import { Flex } from "antd";

interface TopBlockPortfoliosProps {
  isEmpty: boolean;
  onAddSymbol: () => void;
}

export const TopBlockPortfolios: React.FC<TopBlockPortfoliosProps> = ({
  isEmpty,
  onAddSymbol,
}) => {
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
  const currentPortfolioName = currentSelectionName ?? "My Portfolio 2025";
  const isBrokerAccountActive = activeSelectionType === "account";
  const isBrokerBadge = currentSelectionBadge === "Broker";

  if (isEmpty) {
    return (
      <Flex vertical gap={4}>
        <span className={styles.titleText}>My portfolio</span>
        <p className={styles.subtitle}>
          Manage your personal halal investments, holdings, and compliance
          status in one secure dashboard.
        </p>
      </Flex>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <div className={styles.titleRow}>
          <span className={styles.titleText}>{currentPortfolioName}</span>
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
              {currentSelectionBadge}
            </span>
          )}
        </div>
        <p className={styles.subtitle}>
          Manage your personal halal investments, holdings, and compliance
          status in one secure dashboard.
        </p>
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
            Add Symbol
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
