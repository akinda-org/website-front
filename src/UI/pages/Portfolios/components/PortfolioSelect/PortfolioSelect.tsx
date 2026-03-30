import React from "react";
import { LinkOutlined, PlusOutlined } from "@ant-design/icons";
import type { SelectProps } from "antd";
import Select from "../../../../components/CustomAntdComponents/Select";
import { usePortfoliosContext } from "../../Portfolios.context";
import styles from "./PortfolioSelect.module.css";

interface PortfolioSelectProps {
  className?: string;
  size?: "small" | "middle" | "large";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  getPopupContainer?: SelectProps["getPopupContainer"];
}

const ACCOUNT_OPTION_PREFIX = "account:";

export const PortfolioSelect: React.FC<PortfolioSelectProps> = ({
  className = "",
  size = "large",
  open,
  onOpenChange,
  getPopupContainer,
}) => {
  const {
    portfolios,
    accounts,
    selectedPortfolioId,
    selectedAccountId,
    setSelectedPortfolioId,
    setSelectedAccountId,
    openCreateModal,
    openConnectBrokerModal,
    isLoading,
    isError,
  } = usePortfoliosContext();

  const handleChange = React.useCallback(
    (value: string) => {
      if (value.startsWith(ACCOUNT_OPTION_PREFIX)) {
        setSelectedAccountId(value.replace(ACCOUNT_OPTION_PREFIX, ""));
        onOpenChange?.(false);
        return;
      }

      setSelectedPortfolioId(value);
      onOpenChange?.(false);
    },
    [onOpenChange, setSelectedAccountId, setSelectedPortfolioId],
  );

  const handleNewPortfolioClick = React.useCallback(() => {
    openCreateModal();
    onOpenChange?.(false);
  }, [openCreateModal, onOpenChange]);

  const handleConnectBrokerClick = React.useCallback(() => {
    void openConnectBrokerModal();
    onOpenChange?.(false);
  }, [onOpenChange, openConnectBrokerModal]);

  const dropdownRender = React.useCallback(
    (menu: React.ReactNode) => (
      <div className={styles.dropdown}>
        <div className={styles.dropdownHeader}>Your portfolios</div>
        <div className={styles.dropdownMenu}>{menu}</div>
        <div className={styles.divider} />
        <div className={styles.dropdownHeader}>Add portfolio</div>
        <div className={styles.actionGroup}>
          <button
            type="button"
            className={styles.createOption}
            onClick={handleNewPortfolioClick}
          >
            <span className={styles.createIcon}>
              <PlusOutlined />
            </span>
            <span className={styles.createText}>Create Manually</span>
          </button>
          <button
            type="button"
            className={styles.createOption}
            onClick={handleConnectBrokerClick}
          >
            <span className={styles.createIcon}>
              <LinkOutlined />
            </span>
            <span className={styles.createText}>Connect Broker</span>
          </button>
        </div>
      </div>
    ),
    [handleConnectBrokerClick, handleNewPortfolioClick],
  );

  return (
    <Select
      className={`${styles.portfolioSelect} ${className}`}
      size={size}
      open={open}
      {...(open === undefined
        ? { onDropdownVisibleChange: onOpenChange }
        : { onDropdownVisibleChange: onOpenChange })}
      value={
        selectedAccountId
          ? `${ACCOUNT_OPTION_PREFIX}${selectedAccountId}`
          : selectedPortfolioId
      }
      onChange={handleChange}
      loading={isLoading}
      status={isError ? "error" : undefined}
      placeholder="Select portfolio"
      notFoundContent={
        isLoading
          ? "Loading portfolios..."
          : "No portfolios or broker accounts available"
      }
      getPopupContainer={getPopupContainer ?? (() => document.body)}
      dropdownRender={dropdownRender}
      dropdownClassName={styles.selectDropdown}
    >
      {accounts.map((account) => (
        <Select.Option
          key={`${ACCOUNT_OPTION_PREFIX}${account.id}`}
          value={`${ACCOUNT_OPTION_PREFIX}${account.id}`}
        >
          <div className={styles.optionContent}>
            <span className={styles.optionText}>{account.name}</span>
            <span className={`${styles.badge} ${styles.accountBadge}`}>
              Manual broker
            </span>
          </div>
        </Select.Option>
      ))}
      {portfolios.map((portfolio) => (
        <Select.Option key={portfolio.id} value={portfolio.id}>
          <div className={styles.optionContent}>
            <span className={styles.optionText}>{portfolio.name}</span>
            <span className={`${styles.badge} ${styles.portfolioBadge}`}>
              Manual
            </span>
          </div>
        </Select.Option>
      ))}
    </Select>
  );
};
