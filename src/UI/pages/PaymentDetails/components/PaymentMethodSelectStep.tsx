import { useTranslation } from "react-i18next";
import { useAddPaymentMethodModalStyles } from "./addPaymentMethodModal.styles";

interface PaymentMethodSelectStepProps {
  /** Overrides the default subscription payment modal title */
  title?: string;
  onClose: () => void;
  onInternational: () => void;
  onUzbekCards: () => void;
}

function ChevronRight() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9 18L15 12L9 6"
        stroke="#717680"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaymentMethodSelectStep({
  title,
  onClose,
  onInternational,
  onUzbekCards,
}: PaymentMethodSelectStepProps) {
  const { t } = useTranslation();
  const classes = useAddPaymentMethodModalStyles();
  const modalTitle =
    title ?? t("pages.subscriptions.addPaymentMethod.title");

  return (
    <div className={classes.modalInner}>
      <div className={classes.bgPattern}>
        <img
          src="/Background_pattern_decorative.png"
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      <div className={classes.selectHeader}>
        <div className={classes.featuredIcon}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M22 10H2M2 8.2L2 15.8C2 16.9201 2 17.4802 2.21799 17.908C2.40973 18.2843 2.71569 18.5903 3.09202 18.782C3.51984 19 4.0799 19 5.2 19H18.8C19.9201 19 20.4802 19 20.908 18.782C21.2843 18.5903 21.5903 18.2843 21.782 17.908C22 17.4802 22 16.9201 22 15.8V8.2C22 7.0799 22 6.51984 21.782 6.09202C21.5903 5.71569 21.2843 5.40973 20.908 5.21799C20.4802 5 19.9201 5 18.8 5H5.2C4.0799 5 3.51984 5 3.09202 5.21799C2.71569 5.40973 2.40973 5.71569 2.21799 6.09202C2 6.51984 2 7.07989 2 8.2Z"
              stroke="#414651"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p className={classes.modalTitle}>{modalTitle}</p>
      </div>

      <button
        type="button"
        className={classes.closeButton}
        onClick={onClose}
        aria-label={t("pages.subscriptions.addPaymentMethod.close")}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 6L6 18M6 6L18 18"
            stroke="#414651"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className={classes.spacer} />

      <div className={classes.optionsContainer}>
        <button
          type="button"
          className={classes.optionCard}
          onClick={onUzbekCards}
        >
          <div className={classes.optionContent}>
            <p className={classes.optionTitle}>
              {t("pages.subscriptions.addPaymentMethod.uzbekCards")}
            </p>
            <p className={classes.optionSubtitle}>
              {t("pages.subscriptions.addPaymentMethod.uzbekCardsSubtitle")}
            </p>
          </div>
          <ChevronRight />
        </button>

        <button
          type="button"
          className={classes.optionCard}
          onClick={onInternational}
        >
          <div className={classes.optionContent}>
            <p className={classes.optionTitle}>
              {t("pages.subscriptions.addPaymentMethod.internationalCards")}
            </p>
            <p className={classes.optionSubtitle}>
              {t(
                "pages.subscriptions.addPaymentMethod.internationalCardsSubtitle",
              )}
            </p>
          </div>
          <ChevronRight />
        </button>
      </div>

      <div className={classes.selectFooter} />
    </div>
  );
}
