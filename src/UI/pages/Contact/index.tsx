import { MailOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import styles from "./contact.module.css";

const EMAIL = "contact@akinda.io";

export default function Contact() {
  const { t } = useTranslation();
  const p = "pages.staticPages.contactPage.";

  return (
    <article className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>{t(`${p}eyebrow`)}</p>
        <h1 className={styles.title}>{t(`${p}title`)}</h1>
        <p className={styles.subtitle}>{t(`${p}subtitle`)}</p>
      </header>

      <div className={styles.card}>
        <div className={styles.iconWrap} aria-hidden>
          <MailOutlined />
        </div>
        <p className={styles.label}>{t(`${p}emailLabel`)}</p>
        <a className={styles.emailLink} href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <p className={styles.hint}>{t(`${p}hint`)}</p>
      </div>
    </article>
  );
}
