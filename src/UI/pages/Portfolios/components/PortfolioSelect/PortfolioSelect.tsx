import React from "react";
import { LinkOutlined, PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { usePortfoliosContext } from "../../Portfolios.context";
import styles from "./PortfolioSelect.module.css";

interface PortfolioSelectProps {
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

const ACCOUNT_OPTION_PREFIX = "account:";

export const PortfolioSelect: React.FC<PortfolioSelectProps> = ({
  className = "",
  open = false,
  onOpenChange,
  triggerRef,
}) => {
  const { t } = useTranslation();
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
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const options = React.useMemo(
    () => [
      ...accounts.map((account) => ({
        value: `${ACCOUNT_OPTION_PREFIX}${account.id}`,
        name: account.name,
        badge: "Broker",
        isAccount: true,
      })),
      ...portfolios.map((portfolio) => ({
        value: portfolio.id,
        name: portfolio.name,
        badge: "",
        isAccount: false,
      })),
    ],
    [accounts, portfolios],
  );

  const selectedValue = selectedAccountId
    ? `${ACCOUNT_OPTION_PREFIX}${selectedAccountId}`
    : selectedPortfolioId;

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

  React.useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      const targetNode = event.target as Node;

      if (containerRef.current?.contains(targetNode)) {
        return;
      }

      if (triggerRef?.current?.contains(targetNode)) {
        return;
      }

      onOpenChange?.(false);
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [onOpenChange, open, triggerRef]);

  const optionListContent = React.useMemo(() => {
    if (isLoading) {
      return (
        <div className={styles.infoState}>
          {t("pages.portfolios.portfolioSelect.loading")}
        </div>
      );
    }

    if (options.length === 0) {
      return (
        <div className={styles.infoState}>
          {isError
            ? t("pages.portfolios.portfolioSelect.loadError")
            : t("pages.portfolios.portfolioSelect.empty")}
        </div>
      );
    }

    return options.map((option) => {
      const isSelected = option.value === selectedValue;

      return (
        <button
          key={option.value}
          type="button"
          role="option"
          aria-selected={isSelected}
          className={`${styles.optionButton} ${isSelected ? styles.optionButtonSelected : ""}`}
          onClick={() => handleChange(option.value)}
        >
          <div className={styles.optionContent}>
            <span className={styles.optionText}>{option.name}</span>
            {option?.badge && (
              <span
                className={`${styles.badge} ${option.isAccount ? styles.accountBadge : styles.portfolioBadge}`}
              >
                {t("pages.portfolios.badgeBroker")}
              </span>
            )}
          </div>
        </button>
      );
    });
  }, [handleChange, isError, isLoading, options, selectedValue, t]);

  const dropdownContent = React.useMemo(
    () => (
      <div className={`${styles.dropdown} ${styles.customDropdown}`}>
        <div className={styles.dropdownHeader}>
          {t("pages.portfolios.portfolioSelect.yourPortfolios")}
        </div>
        <div className={styles.dropdownMenu} role="listbox">
          {optionListContent}
        </div>
        <div className={styles.divider} />
        <div className={styles.dropdownHeader}>
          {t("pages.portfolios.portfolioSelect.addPortfolio")}
        </div>
        <div className={styles.actionGroup}>
          <button
            type="button"
            className={styles.createOption}
            onClick={handleNewPortfolioClick}
          >
            <span className={styles.createIcon}>
              <PlusOutlined />
            </span>
            <span className={styles.createText}>
              {t("pages.portfolios.portfolioSelect.createManually")}
            </span>
          </button>
          <button
            type="button"
            className={styles.createOption}
            onClick={handleConnectBrokerClick}
          >
            <span className={styles.createIcon}>
              <LinkOutlined />
            </span>
            <span className={styles.createText}>
              {t("pages.portfolios.portfolioSelect.connectBroker")}
            </span>
          </button>
        </div>
      </div>
    ),
    [handleConnectBrokerClick, handleNewPortfolioClick, optionListContent, t],
  );

  return (
    <div
      ref={containerRef}
      className={`${styles.portfolioSelect} ${className}`}
    >
      {open ? dropdownContent : null}
    </div>
  );
};
