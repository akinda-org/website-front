import React from "react";
import { usePortfolioFolders } from "../../../../../api/services/portfolio.hooks";
import type { PortfolioFolder } from "../../../../../api/services/portfolio.type";
import Select from "../../../../components/CustomAntdComponents/Select";
import styles from "./PortfolioSelect.module.css";

interface PortfolioSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  portfolios?: PortfolioFolder[];
  onCreatePortfolio?: () => void;
  className?: string;
  size?: "small" | "middle" | "large";
}

export const PortfolioSelect: React.FC<PortfolioSelectProps> = ({
  value,
  onChange,
  portfolios,
  className = "",
  size = "large",
}) => {
  const { data, isLoading, isError } = usePortfolioFolders({
    page: 1,
    limit: 50,
  });

  const remotePortfolios = React.useMemo<PortfolioFolder[]>(() => {
    return data?.data ?? [];
  }, [data]);

  const portfolioOptions = React.useMemo<PortfolioFolder[]>(() => {
    if (!portfolios || portfolios.length === 0) {
      return remotePortfolios;
    }

    const portfolioMap = new Map<string, PortfolioFolder>();

    portfolios.forEach((portfolio) => {
      portfolioMap.set(portfolio.id, portfolio);
    });

    remotePortfolios.forEach((portfolio) => {
      if (!portfolioMap.has(portfolio.id)) {
        portfolioMap.set(portfolio.id, portfolio);
      }
    });

    return Array.from(portfolioMap.values());
  }, [portfolios, remotePortfolios]);

  const selectedValue = React.useMemo(() => {
    if (value) {
      return value;
    }

    return portfolioOptions[0]?.id;
  }, [value, portfolioOptions]);

  return (
    <Select
      className={`${styles.portfolioSelect} ${className}`}
      size={size}
      value={selectedValue}
      onChange={onChange}
      loading={isLoading}
      status={isError ? "error" : undefined}
      placeholder="Select portfolio"
      notFoundContent={isLoading ? "Loading portfolios..." : "No portfolios"}
      getPopupContainer={(triggerNode) =>
        triggerNode.parentElement || document.body
      }
    >
      {portfolioOptions.map((portfolio) => (
        <Select.Option key={portfolio.id} value={portfolio.id}>
          <span className={styles.optionText}>{portfolio.name}</span>
        </Select.Option>
      ))}
    </Select>
  );
};
