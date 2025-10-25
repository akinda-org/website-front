export const SEO_CONFIG = {
  siteName: "Akinda",
  siteUrl: "https://akinda.com",
  defaultImage: "/Logomark.png",
  defaultDescription:
    "Akinda - Halal investment platform specializing in stock analysis, portfolio management, and financial insights. Discover halal stocks, expert analysis, and build a compliant investment portfolio.",
  defaultKeywords: [
    "halal stocks",
    "islamic finance",
    "halal investing",
    "stock analysis",
    "portfolio management",
    "halal investments",
    "Sharia-compliant stocks",
    "financial analysis",
    "investment platform",
  ].join(", "),
  author: "Akinda",
  twitterHandle: "@akinda",
  lang: "en",
} as const;

export const PAGE_SEO = {
  home: {
    title:
      "Akinda - Halal Investment Platform | Stock Analysis & Portfolio Management",
    description: SEO_CONFIG.defaultDescription,
    keywords: SEO_CONFIG.defaultKeywords,
  },
  stockAnalyses: {
    title: "Stock Analyses | Akinda - Halal Investment Platform",
    description:
      "Discover comprehensive halal stock analyses, expert insights, and Sharia-compliant investment recommendations. Build your portfolio with confidence.",
    keywords:
      "halal stock analysis, stock recommendations, islamic finance, halal investing, portfolio analysis, investment insights",
  },
  reports: {
    title: "Investment Reports | Akinda - Halal Investment Platform",
    description:
      "Access detailed investment reports, market insights, and halal-compliant investment opportunities. Make informed investment decisions.",
    keywords:
      "investment reports, halal investment reports, financial reports, market analysis, investment insights",
  },
  portfolios: {
    title: "Portfolio Management | Akinda - Halal Investment Platform",
    description:
      "Manage your halal investment portfolio with confidence. Track your investments, analyze performance, and optimize your portfolio.",
    keywords:
      "portfolio management, halal portfolio, investment tracking, portfolio optimization, sharia-compliant portfolio",
  },
  academy: {
    title: "Investment Academy | Akinda - Halal Investment Platform",
    description:
      "Learn about halal investing, Islamic finance, and portfolio management through our comprehensive educational resources.",
    keywords:
      "investment education, halal investing course, islamic finance education, investment academy, portfolio management course",
  },
  articles: {
    title: "Investment Articles | Akinda - Halal Investment Platform",
    description:
      "Read expert articles on halal investing, Islamic finance, and market insights to stay informed about your investment journey.",
    keywords:
      "investment articles, halal investing articles, islamic finance articles, financial education, investment insights",
  },
  webinars: {
    title: "Investment Webinars | Akinda - Halal Investment Platform",
    description:
      "Join our webinars and learn from industry experts about halal investing, market trends, and portfolio management strategies.",
    keywords:
      "investment webinars, halal investing webinars, financial education, investment webinars, portfolio management webinars",
  },
  users: {
    title: "User Management | Akinda Admin",
    description:
      "Manage users, roles, and permissions for the Akinda platform.",
    keywords: "user management, admin panel, user administration",
  },
} as const;
