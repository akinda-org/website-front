import { Collapse } from "antd";
import type { CollapseProps } from "antd";
import React from "react";
import styles from "./Landing.module.css";

const FAQ_ITEMS: { key: string; question: string; answer?: string }[] = [
  {
    key: "1",
    question: "What is halal investing?",
    answer:
      "Halal investing is a form of investing that is compliant with Islamic law. It is based on the principles of Sharia law, which prohibits interest-based investments and certain types of trading. Halal investing is a way to invest in a way that is consistent with Islamic principles and values.",
  },
  { key: "2", question: "How does Akinda screen stocks for Shariah compliance?",
    answer:
      "Akinda uses AAOIFI-based screening standards to analyze every stock's business activity, debt-to-equity ratio, and interest income. Non-compliant stocks are automatically filtered out before they reach you.",
  },
  { key: "3", question: "Is investing in the stock market halal or haram?",
    answer:
      "Investing in the stock market is halal. However, not all stocks are halal. Akinda screens stocks for Shariah compliance before they are added to the platform.",
  },
  { key: "4", question: "How is Akinda different from Musaffa or Zoya?",
    answer:
    "Akinda combines Shariah screening, real brokerage trading, portfolio journaling, and halal investing education in one platform — so you can screen, learn, and invest without switching between multiple apps.",  },
  { key: "5", question: "Can beginners start halal investing with Akinda?",
    answer:
    "Yes. Akinda is built for beginners and experienced investors alike, with step-by-step guides, educational content, and a simple interface to help you start investing in halal stocks confidently.",  },
  { key: "6", question: "What are the best halal stocks and ETFs to invest in?",
    answer:
    "Popular Shariah-compliant options include tech leaders like Apple, Google, and NVIDIA, and halal ETFs like SPUS and HLAL. Akinda's screener helps you discover compliant stocks across all sectors.",  },
  { key: "7", question: "Which countries can use Akinda?",
    answer:
    "Akinda is available to investors globally. We support account opening for residents of most countries, with more regions being added regularly.",  },
  { key: "8", question: "Is my money and data safe with Akinda?",
    answer:
    "Yes. Akinda partners with SEC-regulated broker-dealers, and your investments are protected by SIPC insurance. Your personal data is encrypted and never shared with third parties.",  },
  { key: "9", question: "How do I contact Akinda support?",
    answer:
    "You can contact Akinda support by clicking the 'Support' button on the Akinda website and filling out the contact form. You can also email us at support@akinda.io.",  },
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
