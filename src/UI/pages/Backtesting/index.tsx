import { EmbeddedAppFrame } from "../../components/EmbeddedAppFrame/EmbeddedAppFrame";
import { PageSEO } from "../../../components/SEO";

export default function Backtesting() {
  return (
    <>
      <PageSEO page="backtesting" />
      <EmbeddedAppFrame
        src="https://backtestingportfolios.lovable.app/"
        title="Portfolio Backtesting"
      />
    </>
  );
}
