import { useTranslation } from "react-i18next";
import { EmbeddedAppFrame } from "../../components/EmbeddedAppFrame/EmbeddedAppFrame";
import { PageSEO } from "../../../components/SEO";

export default function Backtesting() {
  const { t } = useTranslation();

  return (
    <>
      <PageSEO page="backtesting" />
      <EmbeddedAppFrame
        src="https://backtestingportfolios.lovable.app/"
        title="Portfolio Backtesting"
        heading={t("pages.backtesting.pageTitle")}
      />
    </>
  );
}
