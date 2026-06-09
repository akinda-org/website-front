export const SEO_CONFIG = {
  siteName: "Akinda",
  siteUrl: "https://akinda.io",
  defaultImage: "https://akinda.io/Logomark.png",
  defaultDescription:
    "Akinda is a Halal investment platform offering stock analysis, portfolio management, and insights for ethical investments in financial markets.",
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
    "ethical investing",
  ].join(", "),
  author: "Akinda",
  twitterHandle: "@akinda",
  lang: "en",
  ogType: "website",
} as const;

export const PAGE_SEO = {
  home: {
    title:
      "Akinda - Halal Investment Platform for Stocks",
    description: "Akinda is a Halal investment platform offering stock analysis, portfolio management, and insights for ethical investments in financial markets.",
    keywords: SEO_CONFIG.defaultKeywords,
    ogTitle: "Akinda - Halal Investment Platform for Stocks",
    ogDescription: "Discover Halal stocks, expert analysis, and build a Sharia-compliant investment portfolio with Akinda.",
    ogImage: "https://akinda.io/Logomark.png",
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
    title: "Halal Investing Courses - Akinda Academy",
    description:
      "Explore halal investing courses at Akinda Academy. Learn Muslim investing, halal stock strategies, and portfolio skills with beginner, intermediate, and advanced lessons in English and Uzbek.",
    keywords:
      "halal investing courses, akinda academy, muslim investing, halal stock investing, islamic finance education, learn halal investing",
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
