import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { CheckVerifiedIcon } from "../../../../assets/icons";
import { Paths } from "../../../../router/paths";
import styles from "./CheckoutBreadcrumbs.module.css";

const ChevronRight = () => (
  <svg
    className={styles.separator}
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden
  >
    <path
      d="M6 4L10 8L6 12"
      stroke="currentColor"
      strokeWidth="1.33"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CheckoutBreadcrumbs: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <nav className={styles.nav} aria-label={t("pages.subscriptions.checkout.breadcrumbAria")}>
      <span className={styles.iconWrap}>
        <CheckVerifiedIcon style={{ fontSize: 20 }} />
      </span>
      <ChevronRight />
      <button
        type="button"
        className={styles.link}
        onClick={() => navigate(Paths.SUBSCRIPTIONS)}
      >
        {t("pages.subscriptions.checkout.plansBreadcrumb")}
      </button>
      <ChevronRight />
      <span className={styles.current} aria-current="page">
        {t("pages.subscriptions.checkout.title")}
      </span>
    </nav>
  );
};
