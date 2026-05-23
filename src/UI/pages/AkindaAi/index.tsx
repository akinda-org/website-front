import { EmbeddedAppFrame } from "../../components/EmbeddedAppFrame/EmbeddedAppFrame";
import { PageSEO } from "../../../components/SEO";

export default function AkindaAi() {
  return (
    <>
      <PageSEO page="akindaAi" />
      <EmbeddedAppFrame
        src="https://trading-analyses.lovable.app/"
        title="Akinda AI Trading Analyses"
      />
    </>
  );
}
