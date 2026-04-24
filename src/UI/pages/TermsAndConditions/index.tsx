import { useTranslation } from "react-i18next";
import { LegalDocumentRenderer } from "../../components/LegalDocument/LegalDocumentRenderer";
import { useTermsParagraphs } from "../../../utils/legalParagraphs";

export default function TermsAndConditions() {
  const { t } = useTranslation();
  const paragraphs = useTermsParagraphs();
  return (
    <article>
      <LegalDocumentRenderer
        paragraphs={paragraphs}
        eyebrow={t("pages.staticPages.legal.eyebrow")}
        documentTitle={t("pages.staticPages.legal.termsTitle")}
      />
    </article>
  );
}
