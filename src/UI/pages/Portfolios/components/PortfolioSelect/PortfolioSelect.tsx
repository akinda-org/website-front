import React from "react";
import Select from "../../../../components/CustomAntdComponents/Select";
import { usePortfoliosContext } from "../../Portfolios.context";
import styles from "./PortfolioSelect.module.css";

interface PortfolioSelectProps {
  className?: string;
  size?: "small" | "middle" | "large";
}

export const PortfolioSelect: React.FC<PortfolioSelectProps> = ({
  className = "",
  size = "large",
}) => {
  const {
    portfolios,
    selectedPortfolioId,
    setSelectedPortfolioId,
    isLoading,
    isError,
  } = usePortfoliosContext();

  const handleChange = React.useCallback(
    (value: string) => {
      setSelectedPortfolioId(value);
    },
    [setSelectedPortfolioId]
  );

  return (
    <Select
      className={`${styles.portfolioSelect} ${className}`}
      size={size}
      value={selectedPortfolioId}
      onChange={handleChange}
      loading={isLoading}
      status={isError ? "error" : undefined}
      placeholder="Select portfolio"
      notFoundContent={
        isLoading ? "Loading portfolios..." : "No portfolios available"
      }
      getPopupContainer={(triggerNode) =>
        triggerNode.parentElement || document.body
      }
    >
      {portfolios.map((portfolio) => (
        <Select.Option key={portfolio.id} value={portfolio.id}>
          <span className={styles.optionText}>{portfolio.name}</span>
        </Select.Option>
      ))}
    </Select>
  );
};
