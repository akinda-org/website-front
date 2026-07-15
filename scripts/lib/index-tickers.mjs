import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../data');

function readTickerList(filename) {
  const filePath = path.join(DATA_DIR, filename);
  const tickers = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return tickers.map((symbol) => String(symbol).trim().toUpperCase()).filter(Boolean);
}

/**
 * Major US index constituents for prerender (API-enriched SEO).
 * - S&P 500
 * - NASDAQ-100
 * - Dow Jones Industrial Average (30)
 */
export function getIndexPrerenderSymbols() {
  const sp500 = readTickerList('sp500.json');
  const nasdaq100 = readTickerList('nasdaq-100.json');
  const dowJones = readTickerList('dow-jones.json');

  const merged = [...new Set([...sp500, ...nasdaq100, ...dowJones])].sort();

  return {
    symbols: merged,
    counts: {
      sp500: sp500.length,
      nasdaq100: nasdaq100.length,
      dowJones: dowJones.length,
      merged: merged.length,
    },
  };
}
