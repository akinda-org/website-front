import { useTranslation } from "react-i18next";
import { LegalDocumentRenderer } from "../../components/LegalDocument/LegalDocumentRenderer";
import { useRiskDisclosureParagraphs } from "../../../utils/legalParagraphs";

export default function Disclosures() {
  const { t } = useTranslation();
  const paragraphs = useRiskDisclosureParagraphs();
  return (
    <article>
      <LegalDocumentRenderer
        paragraphs={paragraphs}
        eyebrow={t("pages.staticPages.legal.eyebrow")}
        documentTitle={t("pages.staticPages.legal.disclosuresTitle")}
      />
    </article>
  );
}
