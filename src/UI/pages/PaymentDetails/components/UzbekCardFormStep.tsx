import type { FormInstance } from "antd/es/form";
import { Form } from "antd";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Input } from "../../../components/CustomAntdComponents/Input";
import { useAddPaymentMethodModalStyles } from "./addPaymentMethodModal.styles";

interface UzbekCardFormStepProps {
  form: FormInstance;
  onBack: () => void;
  onClose: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export function UzbekCardFormStep({
  form,
  onBack,
  onClose,
  onSubmit,
  isSubmitting,
}: UzbekCardFormStepProps) {
  const { t } = useTranslation();
  const classes = useAddPaymentMethodModalStyles();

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
        <div
          className={`${classes.featuredIcon} ${classes.featuredIconClickable}`}
          onClick={onBack}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && onBack()}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 12H5M5 12L12 19M5 12L12 5"
              stroke="#414651"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p className={classes.modalTitle}>
          {t("pages.subscriptions.addPaymentMethod.title")}
        </p>
      </div>

      <div className={classes.spacer} />

      <Form form={form} layout="vertical" className={classes.formContainer}>
        <div className={classes.formRow}>
          <Form.Item
            name="card_number"
            className={classes.cardNumberField}
            label={
              <span className={classes.fieldLabel}>
                {t("pages.subscriptions.addPaymentMethod.cardNumber")}
              </span>
            }
            rules={[
              {
                required: true,
                message: t(
                  "pages.subscriptions.addPaymentMethod.cardNumberRequired",
                ),
              },
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  const digitsOnly = value.replace(/\s/g, "");
                  if (digitsOnly.length < 13 || digitsOnly.length > 19) {
                    return Promise.reject(
                      new Error(
                        t(
                          "pages.subscriptions.addPaymentMethod.cardNumberDigits",
                        ),
                      ),
                    );
                  }
                  if (!/^\d+$/.test(digitsOnly)) {
                    return Promise.reject(
                      new Error(
                        t(
                          "pages.subscriptions.addPaymentMethod.cardNumberOnlyDigits",
                        ),
                      ),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              placeholder="0000 0000 0000 0000"
              maxLength={23}
              onChange={(e) => {
                const value = e.target.value.replace(/\s/g, "");
                const formatted =
                  value.match(/.{1,4}/g)?.join(" ") || value;
                form.setFieldValue("card_number", formatted);
              }}
            />
          </Form.Item>

          <Form.Item
            name="expire_date"
            className={classes.expiryField}
            label={
              <span className={classes.fieldLabel}>
                {t("pages.subscriptions.addPaymentMethod.expiry")}
              </span>
            }
            rules={[
              {
                required: true,
                message: t("pages.subscriptions.addPaymentMethod.expiryRequired"),
              },
              {
                pattern: /^(0[1-9]|1[0-2])\/\d{2}$/,
                message: t("pages.subscriptions.addPaymentMethod.expiryFormat"),
              },
            ]}
          >
            <Input
              placeholder="00/00"
              maxLength={5}
              onChange={(e) => {
                let value = e.target.value.replace(/\D/g, "");
                if (value.length >= 2) {
                  value = value.slice(0, 2) + "/" + value.slice(2, 4);
                }
                form.setFieldValue("expire_date", value);
              }}
            />
          </Form.Item>
        </div>
      </Form>

      <div className={classes.formActions}>
        <Button
          type="default"
          size="large"
          block
          onClick={onClose}
          disabled={isSubmitting}
          className={classes.formActionBtn}
        >
          {t("pages.subscriptions.addPaymentMethod.cancel")}
        </Button>
        <Button
          type="primary"
          size="large"
          block
          onClick={onSubmit}
          loading={isSubmitting}
          className={classes.formActionBtn}
        >
          {t("pages.subscriptions.addPaymentMethod.confirm")}
        </Button>
      </div>
    </div>
  );
}
