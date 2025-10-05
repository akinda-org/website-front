import { AmazonChart } from "./AmazonChart";
import { AmazonForecastChart } from "./AmazonForecastChart";
import GaugeChart from "./GaugeChart";
import { RecommendationTrends } from "./RecommendationTrends";

export default function Summary() {
  return (
    <>
      <AmazonChart />
      <AmazonForecastChart />
      <RecommendationTrends />
      <GaugeChart />
    </>
  );
}
