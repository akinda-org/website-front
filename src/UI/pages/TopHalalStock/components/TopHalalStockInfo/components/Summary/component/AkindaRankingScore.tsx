import { RankingTable } from "./RankingTable";
import type { RankingData } from "./RankingTable";

// Данные для рейтинга
const rankingData: RankingData[] = [
  { metric: "Profitability", score: 8, maxScore: 10, color: "#17b26a" },
  { metric: "Liquidity ratio", score: 6, maxScore: 10, color: "#f79009" },
  { metric: "Financial strength", score: 7, maxScore: 10, color: "#17b26a" },
  { metric: "Value", score: 5, maxScore: 10, color: "#f79009" },
  { metric: "Growth", score: 8, maxScore: 10, color: "#f04438" },
  { metric: "Momentum", score: 9, maxScore: 10, color: "#17b26a" },
  { metric: "Dividend", score: 8, maxScore: 10, color: "#17b26a" },
];

export const AkindaRankingScore = () => {
  return <RankingTable title="Akinda ranking score: 8/10" data={rankingData} />;
};
