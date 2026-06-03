import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import { EditPaymentDetailsModal } from "./EditPaymentDetailsModal";

const useStyles = createUseStyles({
  card: {
    boxSizing: "border-box",
    flex: "0 0 auto",
    width: "100%",
    maxWidth: "400px",
    background: "#ffffff",
    border: "1px solid #e9eaeb",
    borderRadius: "12px",
    boxShadow: "0px 1px 2px 0px rgba(10, 13, 18, 0.05)",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  title: {
    margin: 0,
    fontFamily: "Inter",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
  },
  methodGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  methodLabel: {
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#535862",
  },
  methodRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  brandBox: {
    flexShrink: 0,
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "46px",
    height: "32px",
    padding: 0,
    background: "#ffffff",
    border: "1px solid #e9eaeb",
    borderRadius: "4px",
  },
  brandText: {
    fontFamily: "Inter",
    fontSize: "9px",
    fontWeight: 700,
    letterSpacing: "0.3px",
    color: "#1a1f71",
    textTransform: "uppercase",
  },
  visaWordmark: {
    display: "block",
    width: "32px",
    height: "10.43px",
    flexShrink: 0,
  },
  methodAction: {
    display: "inline-flex",
    alignItems: "center",
    gap: "12px",
    padding: 0,
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#6941c6",
    whiteSpace: "nowrap",
    "&:hover": { color: "#53389e" },
    "&:hover $editIcon": { color: "#53389e" },
  },
  editIcon: {
    flexShrink: 0,
    color: "#6941c6",
    transition: "color 0.15s ease",
  },
  emptyText: {
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#535862",
  },
});

type CardBrand = "visa" | "mastercard" | "amex" | "uzcard" | "humo" | "unknown";

interface ParsedPaymentMethod {
  brand: CardBrand;
  display: string;
}

const detectBrand = (value: string): CardBrand => {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("8600")) return "uzcard";
  if (digits.startsWith("9860")) return "humo";
  if (digits.startsWith("4")) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "mastercard";
  if (/^3[47]/.test(digits)) return "amex";
  return "unknown";
};

const brandLabel: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  uzcard: "Uzcard",
  humo: "Humo",
  unknown: "Card",
};

/** Normalize API value into "Brand ************1234" display text. */
const parsePaymentMethod = (raw: string): ParsedPaymentMethod => {
  const trimmed = raw.trim();
  const brand = detectBrand(trimmed);

  const knownPrefixes = Object.values(brandLabel).map((l) => l.toLowerCase());
  const lower = trimmed.toLowerCase();
  const hasBrandPrefix = knownPrefixes.some((prefix) =>
    lower.startsWith(prefix),
  );

  if (hasBrandPrefix) {
    return { brand, display: trimmed };
  }

  const masked = trimmed.replace(/\s/g, "");
  return { brand, display: `${brandLabel[brand]} ${masked}` };
};

/** Official Visa wordmark exported from Figma (node 151:9298). */
const VisaLogo = ({ className }: { className: string }) => (
  <svg
    className={className}
    viewBox="0 0 31.7333 10.4255"
    preserveAspectRatio="xMidYMid meet"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.93367 10.3443H5.18735L3.12794 2.2565C3.03019 1.88446 2.82265 1.55555 2.51735 1.40054C1.75545 1.01097 0.915887 0.700941 0 0.544576V0.233194H4.42411C5.0347 0.233194 5.49264 0.700941 5.56897 1.24417L6.6375 7.0782L9.38248 0.233194H12.0525L7.93367 10.3443ZM13.579 10.3443H10.9853L13.121 0.233194H15.7147L13.579 10.3443ZM19.0703 3.03428C19.1466 2.4897 19.6045 2.17832 20.1388 2.17832C20.9784 2.10014 21.8929 2.25651 22.6562 2.64472L23.1141 0.467746C22.3509 0.156365 21.5113 0 20.7494 0C18.232 0 16.4003 1.40054 16.4003 3.34432C16.4003 4.82304 17.6978 5.59948 18.6137 6.06722C19.6045 6.53362 19.9862 6.845 19.9098 7.3114C19.9098 8.011 19.1466 8.32238 18.3847 8.32238C17.4688 8.32238 16.5529 8.08918 15.7147 7.69962L15.2568 9.87794C16.1726 10.2662 17.1635 10.4225 18.0794 10.4225C20.902 10.4994 22.6562 9.10016 22.6562 7.00002C22.6562 4.3553 19.0703 4.20028 19.0703 3.03428V3.03428ZM31.7333 10.3443L29.6739 0.233194H27.4619C27.0039 0.233194 26.546 0.544576 26.3933 1.01097L22.5798 10.3443H25.2498L25.7827 8.86695H29.0633L29.3686 10.3443H31.7333ZM27.8435 2.95611L28.6054 6.76683H26.4697L27.8435 2.95611Z"
      fill="#172B85"
    />
  </svg>
);

const MastercardLogo = () => (
  <svg width="28" height="18" viewBox="0 0 28 18" fill="none" aria-hidden>
    <circle cx="10" cy="9" r="7" fill="#EB001B" />
    <circle cx="18" cy="9" r="7" fill="#F79E1B" fillOpacity="0.95" />
  </svg>
);

const BrandIcon = ({
  brand,
  textClassName,
  visaWordmarkClassName,
}: {
  brand: CardBrand;
  textClassName: string;
  visaWordmarkClassName: string;
}) => {
  if (brand === "visa") {
    return <VisaLogo className={visaWordmarkClassName} />;
  }
  if (brand === "mastercard") {
    return <MastercardLogo />;
  }
  return <span className={textClassName}>{brandLabel[brand]}</span>;
};

/** edit-05 — pencil inside square (matches Figma / Untitled UI). */
const SquarePenIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
  >
    <path
      d="M9.16699 3.33332H5.66699C4.26686 3.33332 3.5668 3.33332 3.03202 3.6058C2.56161 3.84549 2.17916 4.22794 1.93948 4.69834C1.66699 5.23312 1.66699 5.93319 1.66699 7.33332V14.3333C1.66699 15.7335 1.66699 16.4335 1.93948 16.9683C2.17916 17.4387 2.56161 17.8212 3.03202 18.0608C3.5668 18.3333 4.26686 18.3333 5.66699 18.3333H12.667C14.0671 18.3333 14.7672 18.3333 15.302 18.0608C15.7724 17.8212 16.1548 17.4387 16.3945 16.9683C16.667 16.4335 16.667 15.7335 16.667 14.3333V10.8333M6.66697 13.3333H8.06242C8.47007 13.3333 8.6739 13.3333 8.86571 13.2873C9.03577 13.2464 9.19835 13.1791 9.34747 13.0877C9.51566 12.9847 9.65979 12.8405 9.94804 12.5523L17.917 4.58332C18.6073 3.89296 18.6073 2.77368 17.917 2.08332C17.2266 1.39296 16.1073 1.39296 15.417 2.08332L7.44802 10.0523C7.15977 10.3405 7.01564 10.4847 6.91257 10.6528C6.82119 10.802 6.75385 10.9645 6.71302 11.1346C6.66697 11.3264 6.66697 11.5302 6.66697 11.9379V13.3333Z"
      stroke="currentColor"
      strokeWidth="1.67"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface Props {
  paymentMethod: string | null;
  currentCardId?: string | null;
}

export const PaymentDetailsCard: React.FC<Props> = ({
  paymentMethod,
  currentCardId = null,
}) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const [editModalOpen, setEditModalOpen] = useState(false);

  const parsed = paymentMethod ? parsePaymentMethod(paymentMethod) : null;

  return (
    <>
    <div className={classes.card}>
      <h3 className={classes.title}>
        {t("pages.subscriptions.payment.paymentDetails")}
      </h3>

      <div className={classes.methodGroup}>
        <span className={classes.methodLabel}>
          {t("pages.subscriptions.payment.paymentMethod")}
        </span>

        {parsed ? (
          <div className={classes.methodRow}>
            <div className={classes.brandBox}>
              <BrandIcon
                brand={parsed.brand}
                textClassName={classes.brandText}
                visaWordmarkClassName={classes.visaWordmark}
              />
            </div>
            <button
              type="button"
              className={classes.methodAction}
              onClick={() => setEditModalOpen(true)}
              aria-label={t("pages.subscriptions.payment.editPaymentMethod")}
            >
              <span>{parsed.display}</span>
              <SquarePenIcon className={classes.editIcon} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className={classes.methodAction}
            onClick={() => setEditModalOpen(true)}
          >
            {t("pages.subscriptions.payment.addNewCard")}
          </button>
        )}
      </div>
    </div>

    <EditPaymentDetailsModal
      open={editModalOpen}
      currentCardId={currentCardId}
      onCancel={() => setEditModalOpen(false)}
    />
    </>
  );
};
