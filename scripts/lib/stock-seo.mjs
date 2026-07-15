const SITE_URL = 'https://akinda.io';

export function normalizeHalalStatus(raw) {
  if (!raw?.trim()) return 'unknown';
  const s = raw.toLowerCase().trim().replace(/_/g, '-');
  if (s === 'halal') return 'halal';
  if (s === 'doubtful') return 'doubtful';
  if (s === 'not-halal' || s === 'not halal') return 'not_halal';
  return 'unknown';
}

export function formatStatusLabel(normalized) {
  switch (normalized) {
    case 'halal':
      return 'Halal';
    case 'doubtful':
      return 'Doubtful';
    case 'not_halal':
      return 'Not halal';
    default:
      return 'Not yet classified';
  }
}

export function buildStockTitle(companyName, ticker) {
  if (companyName?.trim()) {
    return `Is ${companyName.trim()} - ${ticker} stock halal and shariah compliant?`;
  }
  return `Is ${ticker} stock halal and shariah compliant?`;
}

export function buildStockDescription(companyName, ticker, normalized) {
  const displayName = companyName?.trim() || ticker;
  const statusLabel = formatStatusLabel(normalized);
  if (normalized === 'unknown') {
    return `Check if ${displayName} (${ticker}) is halal and Shariah compliant. Akinda screening, ratios, and Shariah report.`;
  }
  return `${displayName} (${ticker}) is classified as ${statusLabel} by Akinda Shariah screening. View business activity, financial ratios, and full halal stock report.`;
}

export function buildStockKeywords(companyName, ticker) {
  const displayName = companyName?.trim() || ticker;
  return `${ticker} halal stock, ${displayName} Shariah compliant, islamic finance stock screening`;
}

export function buildStockCanonical(ticker) {
  return `${SITE_URL}/symbol/${encodeURIComponent(ticker)}`;
}

export function buildFaqItems(companyName, ticker, statusLabel) {
  return [
    {
      q: `Is ${ticker} a Shariah-compliant stock?`,
      a: `Akinda screens ${companyName} (${ticker}) using Islamic finance criteria. The current classification is ${statusLabel}. Screening is informational and not a fatwa; consult a qualified scholar for personal guidance.`,
    },
    {
      q: `Can Muslims buy shares of ${companyName}?`,
      a: `Whether a Muslim may invest depends on your school of thought and the stock's Shariah classification. On Akinda, ${companyName} (${ticker}) is currently labeled ${statusLabel}. Always verify with your own research and advisors.`,
    },
  ];
}

export function buildStaticBodyHtml(companyName, ticker, normalized) {
  const displayName = companyName?.trim() || ticker;
  const statusLabel = formatStatusLabel(normalized);
  const verdict =
    normalized === 'unknown'
      ? `Check whether ${displayName} (${ticker}) is halal and Shariah compliant using Akinda screening, financial ratios, and business activity analysis.`
      : `${displayName} (${ticker}) is currently classified as ${statusLabel} by Akinda Shariah screening (AAOIFI-aligned methodology).`;

  const faqItems = buildFaqItems(displayName, ticker, statusLabel);
  const faqHtml = faqItems
    .map(
      (item) =>
        `<li><h3>${escapeHtml(item.q)}</h3><p>${escapeHtml(item.a)}</p></li>`,
    )
    .join('');

  return `<main id="static-stock-seo">
  <h1>${escapeHtml(displayName)} (${escapeHtml(ticker)})</h1>
  <h2>Shariah compliance overview</h2>
  <p>${escapeHtml(verdict)}</p>
  <ul>${faqHtml}</ul>
  <p>Screening is informational and not a fatwa. Consult a qualified scholar for personal guidance.</p>
</main>`;
}

export function buildFaqJsonLd(companyName, ticker, normalized) {
  const displayName = companyName?.trim() || ticker;
  const statusLabel = formatStatusLabel(normalized);
  const faqItems = buildFaqItems(displayName, ticker, statusLabel);
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  }).replace(/</g, '\\u003c');
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function escapeAttr(value) {
  return escapeHtml(value).replace(/'/g, '&#39;');
}

export function injectStockSeo(template, seo) {
  const {
    title,
    description,
    keywords,
    canonical,
    bodyHtml,
    faqJsonLd,
  } = seo;

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapeAttr(description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="keywords"[^>]*>/i,
    `<meta name="keywords" content="${escapeAttr(keywords)}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapeAttr(canonical)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:url"[^>]*>/i,
    `<meta name="twitter:url" content="${escapeAttr(canonical)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
  );

  html = html.replace(
    '<div id="root"></div>',
    `${bodyHtml}\n    <div id="root"></div>`,
  );

  html = html.replace(
    '</head>',
    `    <script type="application/ld+json">${faqJsonLd}</script>\n  </head>`,
  );

  return html;
}
