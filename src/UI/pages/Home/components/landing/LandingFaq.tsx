import { Collapse } from "antd";
import type { CollapseProps } from "antd";
import React from "react";
import styles from "./Landing.module.css";

const FAQ_ITEMS: { key: string; question: string; answer?: string }[] = [
  {
    key: "1",
    question: "Is there a free trial available?",
    answer:
      "Yes, you can try us for free for 30 days. If you want, we’ll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible.",
  },
  { key: "2", question: "Can I change my plan later?" },
  { key: "3", question: "What is your cancellation policy?" },
  { key: "4", question: "Can other info be added to an invoice?" },
  { key: "5", question: "How does billing work?" },
  { key: "6", question: "How do I change my account email?" },
];

export const LandingFaq: React.FC = () => {
  const items: CollapseProps["items"] = FAQ_ITEMS.map(
    ({ key, question, answer }) => ({
      key,
      label: <span className={styles.faqQuestion}>{question}</span>,
      children: answer ? (
        <p className={styles.faqAnswer}>{answer}</p>
      ) : (
        <p className={styles.faqAnswer}>
          Please contact support for details on this topic.
        </p>
      ),
    })
  );

  return (
    <section className={styles.faqSection} aria-labelledby="faq-heading">
      <h2 id="faq-heading" className={styles.faqHeading}>
        Frequently asked questions
      </h2>
      <p className={styles.faqSub}>
        Everything you need to know about the product and billing.
      </p>
      <Collapse
        className={styles.faqCollapse}
        bordered={false}
        defaultActiveKey={["1"]}
        expandIconPosition="end"
        items={items}
      />
    </section>
  );
};
