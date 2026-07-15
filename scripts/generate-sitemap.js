/**
 * Dynamic Sitemap Generator for Akinda.io
 * 
 * This script generates sitemap.xml with dynamic content from API
 * Run this script before deployment to include all articles, reports, webinars, etc.
 * 
 * Usage:
 *   node scripts/generate-sitemap.js
 * 
 * Environment Variables:
 *   API_BASE_URL - Base URL for API (default: https://api.akinda.io)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const API_BASE_URL = process.env.API_BASE_URL || 'https://api.akinda.io';
const SITE_URL = 'https://akinda.io';
const OUTPUT_FILE = path.join(__dirname, '../public/sitemap.xml');
const SYMBOLS_SITEMAP_FILE = path.join(__dirname, '../public/sitemap_symbols.xml');
const SITEMAP_INDEX_FILE = path.join(__dirname, '../public/sitemap_index.xml');

// Public indexable pages (must match src/router/paths.ts routes)
const staticPages = [
  // Homepage
  { url: '/', priority: 1.0, changefreq: 'daily' },

  // Stock research & screening
  { url: '/stock-screener', priority: 0.9, changefreq: 'weekly' },
  { url: '/top-halal-stocks', priority: 0.9, changefreq: 'weekly' },
  { url: '/stock-analyses', priority: 0.9, changefreq: 'weekly' },
  { url: '/screening', priority: 0.8, changefreq: 'weekly' },
  { url: '/insider-by-sector', priority: 0.7, changefreq: 'weekly' },
  { url: '/dividend', priority: 0.7, changefreq: 'weekly' },
  { url: '/summary', priority: 0.8, changefreq: 'daily' },
  { url: '/market-news', priority: 0.8, changefreq: 'daily' },
  { url: '/ready-made-portfolio', priority: 0.8, changefreq: 'weekly' },

  // Reports
  { url: '/reports', priority: 0.9, changefreq: 'weekly' },

  // Tools
  { url: '/investing-calculator', priority: 0.7, changefreq: 'monthly' },
  { url: '/akinda_ai', priority: 0.8, changefreq: 'weekly' },

  // Educational
  { url: '/articles', priority: 0.8, changefreq: 'daily' },
  { url: '/academy', priority: 0.8, changefreq: 'weekly' },
  { url: '/webinars', priority: 0.7, changefreq: 'weekly' },

  // Company & marketing
  { url: '/about', priority: 0.7, changefreq: 'monthly' },
  { url: '/about/founder', priority: 0.6, changefreq: 'monthly' },
  { url: '/our-mission', priority: 0.7, changefreq: 'monthly' },
  { url: '/for-business', priority: 0.8, changefreq: 'monthly' },
  { url: '/contact', priority: 0.6, changefreq: 'monthly' },
  { url: '/community', priority: 0.6, changefreq: 'weekly' },
  { url: '/shariah-screening-methodology', priority: 0.7, changefreq: 'monthly' },

  // Legal
  { url: '/privacy-policy', priority: 0.4, changefreq: 'yearly' },
  { url: '/terms-and-conditions', priority: 0.4, changefreq: 'yearly' },
  { url: '/disclosures', priority: 0.4, changefreq: 'yearly' },

  // Auth
  { url: '/login', priority: 0.5, changefreq: 'monthly' },
  { url: '/sign-up', priority: 0.5, changefreq: 'monthly' },
  { url: '/forgot-password', priority: 0.3, changefreq: 'yearly' },
];

/**
 * Fetch data from API
 */
async function fetchDynamicContent() {
  try {
    // In production, fetch from actual API
    // For now, return empty arrays
    console.log('Fetching dynamic content from API...');
    
    // TODO: Implement actual API calls when API is ready
    // Example:
    // const articles = await fetch(`${API_BASE_URL}/api/v1/articles`).then(r => r.json());
    // const reports = await fetch(`${API_BASE_URL}/api/v1/reports`).then(r => r.json());
    
    return {
      articles: [],
      reports: [],
      webinars: [],
      stocks: [],
    };
  } catch (error) {
    console.error('Error fetching dynamic content:', error);
    return {
      articles: [],
      reports: [],
      webinars: [],
      stocks: [],
    };
  }
}

/**
 * Generate URL entry for sitemap
 */
function generateUrlEntry(url, lastmod, changefreq, priority) {
  return `  <url>
    <loc>${SITE_URL}${url}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

/**
 * Refresh sitemap index so robots.txt / Search Console point at up-to-date child sitemaps.
 */
function generateSitemapIndex(staticLastmod, symbolsLastmod) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap.xml</loc>
    <lastmod>${staticLastmod}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap_symbols.xml</loc>
    <lastmod>${symbolsLastmod}</lastmod>
  </sitemap>
</sitemapindex>
`;

  fs.writeFileSync(SITEMAP_INDEX_FILE, xml, 'utf8');
}

/**
 * Generate sitemap XML
 */
async function generateSitemap() {
  console.log('Generating sitemap.xml...');
  
  const today = new Date().toISOString().split('T')[0];
  const dynamicContent = await fetchDynamicContent();
  
  // Start XML
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  
  <!-- ============================================ -->
  <!-- STATIC PAGES -->
  <!-- Generated: ${new Date().toISOString()} -->
  <!-- ============================================ -->
`;

  // Add static pages
  staticPages.forEach(page => {
    xml += generateUrlEntry(page.url, today, page.changefreq, page.priority) + '\n';
  });

  // Add dynamic content
  if (dynamicContent.articles.length > 0) {
    xml += `\n  <!-- ============================================ -->
  <!-- ARTICLES (${dynamicContent.articles.length} items) -->
  <!-- ============================================ -->\n`;
    
    dynamicContent.articles.forEach(article => {
      const lastmod = article.updated_at || article.created_at || today;
      xml += generateUrlEntry(
        `/articles/${article.id}`,
        lastmod.split('T')[0],
        'monthly',
        0.6
      ) + '\n';
    });
  }

  if (dynamicContent.reports.length > 0) {
    xml += `\n  <!-- ============================================ -->
  <!-- REPORTS (${dynamicContent.reports.length} items) -->
  <!-- ============================================ -->\n`;
    
    dynamicContent.reports.forEach(report => {
      const lastmod = report.updated_at || report.created_at || today;
      xml += generateUrlEntry(
        `/reports/${report.id}`,
        lastmod.split('T')[0],
        'monthly',
        0.7
      ) + '\n';
    });
  }

  if (dynamicContent.webinars.length > 0) {
    xml += `\n  <!-- ============================================ -->
  <!-- WEBINARS (${dynamicContent.webinars.length} items) -->
  <!-- ============================================ -->\n`;
    
    dynamicContent.webinars.forEach(webinar => {
      const lastmod = webinar.updated_at || webinar.created_at || today;
      xml += generateUrlEntry(
        `/webinars/${webinar.id}`,
        lastmod.split('T')[0],
        'monthly',
        0.6
      ) + '\n';
    });
  }

  if (dynamicContent.stocks.length > 0) {
    xml += `\n  <!-- ============================================ -->
  <!-- TOP STOCKS (${dynamicContent.stocks.length} items) -->
  <!-- ============================================ -->\n`;
    
    dynamicContent.stocks.forEach(stock => {
      xml += generateUrlEntry(
        `/symbol/${stock.symbol}`,
        today,
        'weekly',
        0.8
      ) + '\n';
    });
  }

  // Close XML
  xml += `\n  <!-- ============================================ -->
  <!-- Total URLs: ${staticPages.length + dynamicContent.articles.length + dynamicContent.reports.length + dynamicContent.webinars.length + dynamicContent.stocks.length} -->
  <!-- ============================================ -->

</urlset>
`;

  // Write to file
  fs.writeFileSync(OUTPUT_FILE, xml, 'utf8');

  const symbolsLastmod = fs.existsSync(SYMBOLS_SITEMAP_FILE)
    ? fs.statSync(SYMBOLS_SITEMAP_FILE).mtime.toISOString().split('T')[0]
    : today;
  generateSitemapIndex(today, symbolsLastmod);

  console.log(`✅ Sitemap generated successfully!`);
  console.log(`📄 Output: ${OUTPUT_FILE}`);
  console.log(`📄 Index: ${SITEMAP_INDEX_FILE}`);
  console.log(`📊 Total URLs: ${staticPages.length + dynamicContent.articles.length + dynamicContent.reports.length + dynamicContent.webinars.length + dynamicContent.stocks.length}`);
}

// Run generator
generateSitemap().catch(error => {
  console.error('❌ Error generating sitemap:', error);
  process.exit(1);
});

