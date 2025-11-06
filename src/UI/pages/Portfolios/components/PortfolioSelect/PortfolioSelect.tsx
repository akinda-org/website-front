import React, { useState } from "react";
import { PlusOutlined } from "@ant-design/icons";
import Select from "../../../../components/CustomAntdComponents/Select";
import { CreateModal } from "../../CreateModal";
import styles from "./PortfolioSelect.module.css";

export interface Portfolio {
  id: string;
  name: string;
}

interface PortfolioSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  portfolios?: Portfolio[];
  onCreatePortfolio?: () => void;
  className?: string;
  size?: "small" | "middle" | "large";
}

/**
 * PortfolioSelect - Select component for choosing portfolios
 *
 * @example
 * ```tsx
 * <PortfolioSelect
 *   value={selectedPortfolioId}
 *   onChange={handlePortfolioChange}
 *   portfolios={portfoliosList}
 *   onCreatePortfolio={handleCreatePortfolio}
 * />
 * ```
 */
export const PortfolioSelect: React.FC<PortfolioSelectProps> = ({
  value,
  onChange,
  portfolios = [],
  onCreatePortfolio,
  className = "",
  size = "large",
}) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Default portfolios if none provided
  const defaultPortfolios: Portfolio[] = [
    { id: "1", name: "My Portfolio 2024" },
    { id: "2", name: "My Portfolio 2025" },
    { id: "3", name: "My Portfolio 2026" },
  ];

  const portfolioList = portfolios.length > 0 ? portfolios : defaultPortfolios;

  // Find selected portfolio name for display
  // const selectedPortfolio =
  //   portfolioList.find((p) => p.id === value) || portfolioList[1];
  // const displayValue = selectedPortfolio?.name || "";

  const handleCreateClick = () => {
    setIsCreateModalOpen(true);
    onCreatePortfolio?.();
  };

  const handleCreateModalClose = () => {
    setIsCreateModalOpen(false);
  };

  return (
    <>
      <Select
        className={`${styles.portfolioSelect} ${className}`}
        size={size}
        value={value || portfolioList[1]?.id}
        onChange={onChange}
        dropdownRender={(menu) => (
          <div className={styles.dropdown}>
            {menu}
            <div className={styles.divider} />
            <div className={styles.createOption} onClick={handleCreateClick}>
              <PlusOutlined className={styles.createIcon} />
              <span className={styles.createText}>Create Portfolio</span>
            </div>
          </div>
        )}
        getPopupContainer={(triggerNode) =>
          triggerNode.parentElement || document.body
        }
      >
        {portfolioList.map((portfolio) => (
          <Select.Option key={portfolio.id} value={portfolio.id}>
            <span className={styles.optionText}>{portfolio.name}</span>
          </Select.Option>
        ))}
      </Select>
      <CreateModal
        isCreateModalOpen={isCreateModalOpen}
        setIsCreateModalOpen={handleCreateModalClose}
      />
    </>
  );
};
