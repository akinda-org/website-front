import { useTranslation } from "react-i18next";
import { LegalDocumentRenderer } from "../../components/LegalDocument/LegalDocumentRenderer";
import { usePrivacyCookieParagraphs } from "../../../utils/legalParagraphs";

export default function PrivacyPolicy() {
  const { t } = useTranslation();
  const paragraphs = usePrivacyCookieParagraphs();
  return (
    <article>
      <LegalDocumentRenderer
        paragraphs={paragraphs}
        eyebrow={t("pages.staticPages.legal.eyebrow")}
        documentTitle={t("pages.staticPages.legal.privacyTitle")}
      />
    </article>
  );
}
