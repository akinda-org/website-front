import { useTranslation } from "react-i18next";
import { EmbeddedAppFrame } from "../../components/EmbeddedAppFrame/EmbeddedAppFrame";
import { PageSEO } from "../../../components/SEO";

export default function AkindaAi() {
  const { t } = useTranslation();

  return (
    <>
      <PageSEO page="akindaAi" />
      <EmbeddedAppFrame
        src="https://trading-analyses.lovable.app/"
        title="Akinda AI Trading Analyses"
        heading={t("pages.akindaAi.pageTitle")}
      />
    </>
  );
}
