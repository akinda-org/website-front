import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PathGenerators } from "../../../../../router/paths";
import { StockSearch } from "../../../../components/StockSearch";
import styles from "./Landing.module.css";

export const MarketingHero: React.FC = () => {
  const navigate = useNavigate();
  const [shortcutLabel, setShortcutLabel] = useState("Ctrl K");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isMac = navigator.platform.toUpperCase().includes("MAC");
    setShortcutLabel(isMac ? "⌘K" : "Ctrl K");
  }, []);

  const handleSelect = (symbol: string) => {
    navigate(PathGenerators.SYMBOL(symbol));
  };

  return (
    <div className={styles.innerWide}>
      <div className={styles.heroBlock}>
        <h1 className={styles.heroTitle}>
          Halal Investment Platform for Stocks
        </h1>
        <p className={styles.heroSubtitle}>
          Screen, analyze and track global stocks based on transparent Islamic
          financial criteria.
        </p>
        <div className={styles.heroSearchWrap}>
          <StockSearch
            width="100%"
            placeholder="Search"
            onSelect={handleSelect}
          />
          <span className={styles.heroSearchShortcut}>{shortcutLabel}</span>
        </div>
      </div>
    </div>
  );
};
