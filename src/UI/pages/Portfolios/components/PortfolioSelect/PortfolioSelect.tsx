import React from "react";
import { PlusOutlined } from "@ant-design/icons";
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

export const PortfolioSelect: React.FC<PortfolioSelectProps> = ({
  className = "",
  size = "large",
  open,
  onOpenChange,
  getPopupContainer,
}) => {
  const {
    portfolios,
    selectedPortfolioId,
    setSelectedPortfolioId,
    openCreateModal,
    isLoading,
    isError,
  } = usePortfoliosContext();

  const handleChange = React.useCallback(
    (value: string) => {
      setSelectedPortfolioId(value);
      onOpenChange?.(false);
    },
    [setSelectedPortfolioId, onOpenChange],
  );

  const handleNewPortfolioClick = React.useCallback(() => {
    openCreateModal();
    onOpenChange?.(false);
  }, [openCreateModal, onOpenChange]);

  const dropdownRender = React.useCallback(
    (menu: React.ReactNode) => (
      <div className={styles.dropdown}>
        <div className={styles.dropdownHeader}>Portfolios</div>
        <div className={styles.divider} />
        <button
          type="button"
          className={styles.createOption}
          onClick={handleNewPortfolioClick}
        >
          <span className={styles.createIcon}>
            <PlusOutlined />
          </span>
          <span className={styles.createText}>New portfolio</span>
        </button>
        <div className={styles.divider} />
        <div className={styles.dropdownMenu}>{menu}</div>
      </div>
    ),
    [handleNewPortfolioClick],
  );

  return (
    <Select
      className={`${styles.portfolioSelect} ${className}`}
      size={size}
      open={open}
      {...(open === undefined
        ? { onDropdownVisibleChange: onOpenChange }
        : { onDropdownVisibleChange: onOpenChange })}
      value={selectedPortfolioId}
      onChange={handleChange}
      loading={isLoading}
      status={isError ? "error" : undefined}
      placeholder="Select portfolio"
      notFoundContent={
        isLoading ? "Loading portfolios..." : "No portfolios available"
      }
      getPopupContainer={getPopupContainer ?? (() => document.body)}
      dropdownRender={dropdownRender}
      dropdownClassName={styles.selectDropdown}
    >
      {portfolios.map((portfolio) => (
        <Select.Option key={portfolio.id} value={portfolio.id}>
          <span className={styles.optionText}>{portfolio.name}</span>
        </Select.Option>
      ))}
    </Select>
  );
};
