// TradingViewWidget.jsx
import { useEffect, useRef, memo } from "react";
import { useParams } from "react-router-dom";

function TradingViewWidget() {
  const { symbol = "AAPL" } = useParams<{ symbol: string }>();
  const container = useRef<HTMLDivElement>(null);

  // Extract symbol without exchange prefix for display
  const displaySymbol = symbol.includes(":")
    ? symbol.split(":")[1]?.toUpperCase() || symbol.toUpperCase()
    : symbol.toUpperCase();

  // Format symbol for TradingView (default to NASDAQ if no exchange specified)
  const tradingViewSymbol = symbol.includes(":")
    ? symbol.toUpperCase()
    : `NASDAQ:${symbol.toUpperCase()}`;

  // Format symbol for TradingView URL (exchange-symbol format)
  const tradingViewUrlSymbol = symbol.includes(":")
    ? symbol.replace(":", "-").toUpperCase()
    : `NASDAQ-${symbol.toUpperCase()}`;

  useEffect(() => {
    if (!container.current) return;

    // Clear previous script if it exists
    const existingScript = container.current.querySelector("script");
    if (existingScript) {
      container.current.removeChild(existingScript);
    }

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;

    script.innerHTML = `
        {
          "allow_symbol_change": true,
          "calendar": false,
          "details": false,
          "hide_side_toolbar": true,
          "hide_top_toolbar": false,
          "hide_legend": true,
          "hide_volume": true,
          "hotlist": false,
          "interval": "D",
          "locale": "en",
          "save_image": true,
          "style": "2",
          "symbol": "${tradingViewSymbol}",
          "theme": "light",
          "timezone": "Etc/UTC",
          "backgroundColor": "#ffffff",
          "gridColor": "rgba(46, 46, 46, 0.06)",
          "watchlist": [],
          "withdateranges": false,
          "compareSymbols": [],
          "studies": [],
          "autosize": true
        }`;
    container.current.appendChild(script);
  }, [symbol, tradingViewSymbol]);

  return (
    <div
      className="tradingview-widget-container"
      ref={container}
      style={{
        height: "100vh",
        minHeight: "450px",
        width: "100vw",
        margin: 0,
        padding: 0,
      }}
    >
      <div
        className="tradingview-widget-container__widget"
        style={{ height: "calc(100% - 32px)", width: "100%" }}
      ></div>
      <div className="tradingview-widget-copyright">
        <a
          href={`https://www.tradingview.com/symbols/${tradingViewUrlSymbol}/`}
          rel="noopener nofollow"
          target="_blank"
        >
          <span className="blue-text">{displaySymbol} stock chart</span>
        </a>
        <span className="trademark"> by TradingView</span>
      </div>
    </div>
  );
}

export default memo(TradingViewWidget);
