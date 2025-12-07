import React, { useMemo } from "react";
import { createUseStyles } from "react-jss";
import { StockCard } from "../../../../../UI/components/StockCard";
import { useQuotes } from "../../../../../api/services/financial-integration.hooks";
import type { QuoteItem } from "../../../../../api/services/financial-integration.type";

const useStyles = createUseStyles({
  container: {
    display: "grid",
    gap: "24px",
    width: "100%",
    gridTemplateColumns: "repeat(4, 1fr)",
    "@media (max-width: 1200px)": {
      gridTemplateColumns: "repeat(2, 1fr)",
    },
    "@media (max-width: 600px)": {
      gridTemplateColumns: "repeat(2,1fr)",
      gap: "8px",
    },
    "@media (max-width: 480px)": {
      gap: "6px",
    },
  },
  cardWrapper: {
    flex: "1 0 25%",
    minWidth: 0,
  },
});

// Mapping of display names to API symbols
const INDEX_MAPPING: Record<string, string> = {
  "S&P 500": "SPY",
  NASDAQ: "^NDAQ",
  "Dow Jones": "^DJI",
  "Russell 2000": "^RUT",
};

interface ChartDataPoint {
  name: string;
  value: number;
}

export const QuotesCards: React.FC = () => {
  const classes = useStyles();
  const { data: quotesData, isLoading, error } = useQuotes();

  // Find quote by symbol (with or without ^ prefix)
  const findQuote = (displayName: string): QuoteItem | undefined => {
    if (!quotesData?.data) return undefined;

    const apiSymbol = INDEX_MAPPING[displayName];
    if (!apiSymbol) return undefined;

    // Try to find with ^ prefix first, then without
    return (
      quotesData.data.find((q) => q.symbol === apiSymbol) ||
      quotesData.data.find(
        (q) => q.symbol === apiSymbol.replace("^", "") || q.symbol === apiSymbol
      )
    );
  };

  // Prepare data for each index
  const indicesData = useMemo(() => {
    const sp500Quote = findQuote("S&P 500");
    const nasdaqQuote = findQuote("NASDAQ");
    const dowQuote = findQuote("Dow Jones");
    const russellQuote = findQuote("Russell 2000");

    return [
      {
        displayName: "S&P 500",
        quote: sp500Quote,
      },
      {
        displayName: "Nasdaq",
        quote: nasdaqQuote,
      },
      {
        displayName: "Dow Jones",
        quote: dowQuote,
      },
      {
        displayName: "Russell 2000",
        quote: russellQuote,
      },
    ];
  }, [quotesData]);

  if (isLoading) {
    return (
      <div className={classes.container}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={classes.cardWrapper}>
            <div>Loading...</div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div>Error loading quotes: {error.message}</div>;
  }

  return (
    <div className={classes.container}>
      {indicesData.map(({ displayName, quote }) => {
        if (!quote) {
          return (
            <div key={displayName} className={classes.cardWrapper}>
              <div>No data for {displayName}</div>
            </div>
          );
        }

        const isPositive = quote.changePercentage >= 0;
        const percentage = Math.abs(quote.changePercentage);

        // Create simple chart data from previous close and current price
        const chartData: ChartDataPoint[] = [
          { name: "1", value: quote.previousClose },
          { name: "2", value: quote.price },
        ];

        return (
          <div key={displayName} className={classes.cardWrapper}>
            <StockCard
              price={quote.price}
              title={displayName}
              percentage={percentage}
              data={chartData}
              isPositive={isPositive}
            />
          </div>
        );
      })}
    </div>
  );
};
