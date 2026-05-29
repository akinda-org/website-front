import React from "react";
import type { CardBrand } from "../utils/cardDisplay";
import { getCardBrandLabel } from "../utils/cardDisplay";
import styles from "./CheckoutPaymentMethods.module.css";

const MastercardLogo = () => (
  <svg width="28" height="18" viewBox="0 0 28 18" fill="none" aria-hidden>
    <circle cx="10" cy="9" r="7" fill="#EB001B" />
    <circle cx="18" cy="9" r="7" fill="#F79E1B" fillOpacity="0.95" />
  </svg>
);

interface Props {
  brand: CardBrand;
}

export const PaymentMethodBrandIcon: React.FC<Props> = ({ brand }) => {
  if (brand === "visa") {
    return (
      <img
        src="/payment/visa-logo.svg"
        alt=""
        className={styles.visaLogo}
        aria-hidden
      />
    );
  }

  if (brand === "mastercard") {
    return <MastercardLogo />;
  }

  return (
    <span className={styles.brandText}>{getCardBrandLabel(brand)}</span>
  );
};
