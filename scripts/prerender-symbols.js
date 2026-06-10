/**
 * Post-build prerender for /symbol/:ticker pages.
 *
 * Writes dist/symbol/TICKER/index.html with stock-specific meta + crawlable HTML
 * so Google can index pages without executing the SPA.
 *
 * Usage:
 *   node scripts/prerender-symbols.js
 *
 * Env:
 *   API_BASE_URL — default https://api.akinda.io/api/v1
 *   PRERENDER_CONCURRENCY — parallel API requests (default 12)
 *   PRERENDER_SKIP_API — if "true", skip API and use ticker-only copy
 *   PRERENDER_SYMBOL_LIMIT — max symbols to prerender (default: all in sitemap)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  buildFaqJsonLd,
  buildStaticBodyHtml,
  buildStockCanonical,
  buildStockDescription,
  buildStockKeywords,
  buildStockTitle,
  injectStockSeo,
  normalizeHalalStatus,
} from './lib/stock-seo.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.join(__dirname, '../dist');
const TEMPLATE_FILE = path.join(DIST_DIR, 'index.html');
const SITEMAP_SYMBOLS_FILE = path.join(__dirname, '../public/sitemap_symbols.xml');

const API_BASE_URL = process.env.API_BASE_URL || 'https://api.akinda.io/api/v1';
const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY || 12);
const SKIP_API = process.env.PRERENDER_SKIP_API === 'true';
const SYMBOL_LIMIT = process.env.PRERENDER_SYMBOL_LIMIT
  ? Number(process.env.PRERENDER_SYMBOL_LIMIT)
  : null;

function parseSymbolsFromSitemap(xml) {
  const matches = [...xml.matchAll(/<loc>https:\/\/akinda\.io\/symbol\/([^<]+)<\/loc>/g)];
  return [...new Set(matches.map((match) => decodeURIComponent(match[1]).toUpperCase()))];
}

async function fetchAnalytics(symbol) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(
      `${API_BASE_URL}/financial-analytics/${encodeURIComponent(symbol)}`,
      { signal: controller.signal },
    );

    if (!response.ok) {
      return null;
    }

    const payload = await response.json();
    return payload?.data ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function buildSeoPayload(symbol, analytics) {
  const ticker = (analytics?.symbol ?? symbol).toUpperCase();
  const companyName = analytics?.companyProfile?.companyName?.trim() || null;
  const normalized = normalizeHalalStatus(analytics?.halal_status);

  return {
    title: buildStockTitle(companyName, ticker),
    description: buildStockDescription(companyName, ticker, normalized),
    keywords: buildStockKeywords(companyName, ticker),
    canonical: buildStockCanonical(ticker),
    bodyHtml: buildStaticBodyHtml(companyName, ticker, normalized),
    faqJsonLd: buildFaqJsonLd(companyName, ticker, normalized),
  };
}

function writePrerenderedPage(template, symbol, seo) {
  const html = injectStockSeo(template, seo);
  const outputDir = path.join(DIST_DIR, 'symbol', symbol);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, 'index.html'), html, 'utf8');
}

async function mapWithConcurrency(items, concurrency, mapper) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const current = nextIndex;
      nextIndex += 1;
      results[current] = await mapper(items[current], current);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

async function prerenderSymbols() {
  if (!fs.existsSync(TEMPLATE_FILE)) {
    console.error('❌ dist/index.html not found. Run vite build first.');
    process.exit(1);
  }

  if (!fs.existsSync(SITEMAP_SYMBOLS_FILE)) {
    console.error('❌ public/sitemap_symbols.xml not found.');
    process.exit(1);
  }

  const template = fs.readFileSync(TEMPLATE_FILE, 'utf8');
  const sitemapXml = fs.readFileSync(SITEMAP_SYMBOLS_FILE, 'utf8');
  let symbols = parseSymbolsFromSitemap(sitemapXml);

  if (SYMBOL_LIMIT && SYMBOL_LIMIT > 0) {
    symbols = symbols.slice(0, SYMBOL_LIMIT);
  }

  console.log(`Prerendering ${symbols.length} symbol pages...`);
  console.log(`API: ${SKIP_API ? 'skipped' : API_BASE_URL}`);
  console.log(`Concurrency: ${CONCURRENCY}`);

  let successCount = 0;
  let fallbackCount = 0;

  await mapWithConcurrency(symbols, CONCURRENCY, async (symbol) => {
    const analytics = SKIP_API ? null : await fetchAnalytics(symbol);
    const seo = buildSeoPayload(symbol, analytics);
    writePrerenderedPage(template, symbol, seo);

    if (analytics) {
      successCount += 1;
    } else {
      fallbackCount += 1;
    }
  });

  console.log('✅ Symbol prerender complete');
  console.log(`📄 Output: ${path.join(DIST_DIR, 'symbol')}`);
  console.log(`📊 Pages: ${symbols.length} (${successCount} with API data, ${fallbackCount} fallback)`);
}

prerenderSymbols().catch((error) => {
  console.error('❌ Prerender failed:', error);
  process.exit(1);
});
