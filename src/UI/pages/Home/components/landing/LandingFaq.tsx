import { Collapse } from "antd";
import type { CollapseProps } from "antd";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import styles from "./Landing.module.css";

const FAQ_KEYS = [
  "q1",
  "q2",
  "q3",
  "q4",
  "q5",
  "q6",
  "q7",
  "q8",
  "q9",
] as const;

export const LandingFaq: React.FC = () => {
  const { t } = useTranslation();

  const items: CollapseProps["items"] = useMemo(
    () =>
      FAQ_KEYS.map((key) => ({
        key,
        label: (
          <span className={styles.faqQuestion}>
            {t(`home.faq.${key}.q`)}
          </span>
        ),
        children: (
          <p className={styles.faqAnswer}>{t(`home.faq.${key}.a`)}</p>
        ),
      })),
    [t],
  );

  return (
    <section className={styles.faqSection} aria-labelledby="faq-heading">
      <h2 id="faq-heading" className={styles.faqHeading}>
        {t("home.faq.title")}
      </h2>
      <p className={styles.faqSub}>{t("home.faq.subtitle")}</p>
      <Collapse
        className={styles.faqCollapse}
        bordered={false}
        defaultActiveKey={["q1"]}
        expandIconPosition="end"
        items={items}
      />
    </section>
  );
};
