/**
 * Page-specific SEO configuration
 * Based on Google Sheets: https://docs.google.com/spreadsheets/d/13IBB5gXECDdXAYn6PBMrNuLaQOLMWHE0UTsKARXwa4c/
 */

export interface PageSEOConfig {
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType?: string;
  canonical?: string;
}

const DEFAULT_OG_IMAGE = "https://akinda.io/Logomark.png";

export const PAGE_META_TAGS: Record<string, PageSEOConfig> = {
  // Home Page
  home: {
    title: "Akinda - Halal Investment Platform for Stocks",
    description:
      "Akinda is a Halal investment platform offering stock analysis, portfolio management, and insights for ethical investments in financial markets.",
    keywords:
      "halal stocks, islamic finance, halal investing, stock analysis, portfolio management, Sharia-compliant investing, ethical investments, halal portfolio",
    ogTitle: "Akinda - Halal Investment Platform for Stocks",
    ogDescription:
      "Discover Halal stocks, expert analysis, and build a Sharia-compliant investment portfolio with Akinda.",
    ogImage: DEFAULT_OG_IMAGE,
    ogType: "website",
    canonical: "https://akinda.io/",
  },

  // Stock Analyses
  stockAnalyses: {
    title: "Halal Stock Analysis | Akinda Investment Platform",
    description:
      "Access comprehensive Halal stock analysis, Sharia-compliant investment recommendations, and expert insights to build your ethical investment portfolio.",
    keywords:
      "halal stock analysis, Sharia-compliant stocks, islamic stock screening, halal investing analysis, stock recommendations, ethical stock analysis",
    ogTitle: "Halal Stock Analysis | Expert Investment Insights",
    ogDescription:
      "Discover Halal stocks with detailed analysis and Sharia-compliant investment recommendations.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/stock-analyses",
  },

  // Reports
  reports: {
    title: "Investment Reports | Halal Stock Analysis & Market Insights",
    description:
      "Access detailed investment reports, market insights, and Halal-compliant investment opportunities. Make informed decisions with expert analysis.",
    keywords:
      "investment reports, halal investment reports, market analysis, financial reports, stock market insights, Sharia-compliant reports",
    ogTitle: "Investment Reports | Market Insights & Analysis",
    ogDescription:
      "Get detailed investment reports and market insights for Halal investments.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/reports",
  },

  // Portfolios
  portfolios: {
    title: "Portfolio Management | Halal Investment Tracking",
    description:
      "Manage your Halal investment portfolio with confidence. Track investments, analyze performance, and optimize your Sharia-compliant portfolio.",
    keywords:
      "portfolio management, halal portfolio, investment tracking, portfolio optimization, Sharia-compliant portfolio, portfolio performance",
    ogTitle: "Portfolio Management | Track Your Halal Investments",
    ogDescription:
      "Manage and optimize your Halal investment portfolio with expert tools and insights.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/portfolios",
  },

  // Academy
  academy: {
    title: "Halal Investing Courses - Akinda Academy",
    description:
      "Explore halal investing courses at Akinda Academy. Learn Muslim investing, halal stock strategies, and portfolio skills with beginner, intermediate, and advanced lessons in English and Uzbek.",
    keywords:
      "halal investing courses, akinda academy, muslim investing, halal stock investing, islamic finance education, learn halal investing, investment courses uzbekistan",
    ogTitle: "Halal Investing Courses - Akinda Academy",
    ogDescription:
      "Learn halal investing step by step with Akinda Academy—from Muslim investing basics to advanced portfolio strategies.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/academy",
  },

  // Articles
  articles: {
    title: "Investment Articles | Halal Investing Insights & Analysis",
    description:
      "Read expert articles on Halal investing, Islamic finance, market trends, and investment strategies. Stay informed about your investment journey.",
    keywords:
      "investment articles, halal investing articles, islamic finance blog, investment insights, financial education, halal stock news",
    ogTitle: "Investment Articles | Expert Insights & Analysis",
    ogDescription:
      "Explore expert articles on Halal investing, Islamic finance, and market insights.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/articles",
  },

  // Webinars
  webinars: {
    title: "Investment Webinars | Halal Investing Education & Training",
    description:
      "Join our webinars and learn from industry experts about Halal investing, market trends, and portfolio management strategies.",
    keywords:
      "investment webinars, halal investing webinars, financial education, investment training, portfolio management webinars, islamic finance webinars",
    ogTitle: "Investment Webinars | Learn from Experts",
    ogDescription:
      "Join expert-led webinars on Halal investing and portfolio management.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/webinars",
  },

  // Top Halal Stocks
  topHalalStocks: {
    title: "Top Halal Stocks | Best Sharia-Compliant Investments 2026",
    description:
      "Discover the top Halal stocks and best Sharia-compliant investment opportunities. Expert rankings and analysis of ethical stocks.",
    keywords:
      "top halal stocks, best halal stocks, Sharia-compliant stocks, top islamic stocks, halal stock rankings, best ethical investments",
    ogTitle: "Top Halal Stocks | Best Sharia-Compliant Investments",
    ogDescription:
      "Explore the top-ranked Halal stocks and best Sharia-compliant investment opportunities.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/top-halal-stocks",
  },

  // My Portfolio
  myPortfolio: {
    title: "My Portfolio | Halal Investment Tracking - Akinda",
    description:
      "Track your halal stock portfolio, monitor performance, and manage Sharia-compliant holdings in one place with Akinda.",
    keywords:
      "my halal portfolio, portfolio tracking, halal investment tracker, Sharia-compliant holdings, stock portfolio management",
    ogTitle: "My Portfolio | Track Your Halal Investments",
    ogDescription:
      "Monitor your halal stock portfolio and Sharia-compliant holdings with Akinda.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/my-portfolio",
  },

  // Akinda AI
  akindaAi: {
    title: "Akinda AI | Halal Stock Analysis & Trading Insights",
    description:
      "Use Akinda AI for intelligent halal stock analysis, trading insights, and Sharia-compliant investment research powered by AI.",
    keywords:
      "akinda ai, halal stock ai, AI stock analysis, islamic finance ai, trading analysis, Sharia-compliant research",
    ogTitle: "Akinda AI | Halal Stock Analysis",
    ogDescription:
      "Get AI-powered halal stock analysis and Sharia-compliant trading insights with Akinda AI.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/akinda_ai",
  },

  // Investing Calculator
  investingCalculator: {
    title: "Investing Calculator | Halal Investment Growth Planner - Akinda",
    description:
      "Project your halal investment growth with Akinda's compound interest calculator. Plan monthly contributions and long-term returns.",
    keywords:
      "investing calculator, compound interest calculator, halal investment planner, portfolio growth calculator, islamic finance calculator",
    ogTitle: "Investing Calculator | Plan Your Halal Returns",
    ogDescription:
      "Calculate compound growth for your halal investments with monthly contributions and long-term projections.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/investing-calculator",
  },

  // Backtesting
  backtesting: {
    title: "Portfolio Backtesting | Test Halal Investment Strategies - Akinda",
    description:
      "Backtest halal portfolio strategies with historical data. Evaluate Sharia-compliant investment performance before you invest.",
    keywords:
      "portfolio backtesting, halal portfolio backtest, investment strategy testing, Sharia-compliant backtesting, stock portfolio simulation",
    ogTitle: "Portfolio Backtesting | Halal Strategy Testing",
    ogDescription:
      "Test halal investment strategies against historical data with Akinda's portfolio backtesting tool.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/backtesting",
  },

  // Ready-Made Portfolio
  readyMadePortfolio: {
    title: "Ready-Made Halal Portfolio | Sharia-Compliant Stock Picks - Akinda",
    description:
      "Explore Akinda's ready-made halal portfolio with expertly screened Sharia-compliant stocks you can follow or replicate.",
    keywords:
      "ready-made halal portfolio, halal stock portfolio, Sharia-compliant portfolio, curated halal stocks, islamic investment portfolio",
    ogTitle: "Ready-Made Halal Portfolio | Expert Stock Picks",
    ogDescription:
      "Browse a curated ready-made portfolio of Sharia-compliant halal stocks selected by Akinda experts.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/ready-made-portfolio",
  },

  // Stock Screener (public)
  stockScreener: {
    title: "Free Halal Stock Screener: Find Shariah Compliant Stocks Globally",
    description:
      "Use Akinda's free halal stock screener to filter AAOIFI-compliant stocks by sector, ratings, and fundamentals. Find Shariah-compliant investments worldwide.",
    keywords:
      "halal stock screener, shariah compliant stocks, free stock screener, islamic stock filter, AAOIFI screener, halal investing",
    ogTitle: "Free Halal Stock Screener | Akinda",
    ogDescription:
      "Find Shariah-compliant stocks globally with Akinda's free halal stock screener.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/stock-screener",
  },

  // For Business (API)
  forBusiness: {
    title: "Halal Stock API - Shariah Compliance Data",
    description:
      "Enterprise-grade Shariah-compliant stock data API. AAOIFI screening, AI SEC analysis, and REST endpoints for fintech, banks, and robo-advisors.",
    keywords:
      "akinda api, halal stock api, shariah compliance api, islamic finance api, enterprise halal data, AAOIFI screening api",
    ogTitle: "Halal Stock API - Shariah Compliance Data",
    ogDescription:
      "Level up your platform with AAOIFI-compliant halal stock screening via simple REST endpoints.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/for-business",
  },

  // Auth Pages
  login: {
    title: "Login | Akinda Halal Investment Platform",
    description:
      "Login to your Akinda account to access Halal stock analysis, portfolio management, and investment insights.",
    keywords: "akinda login, halal investment login, portfolio access",
    ogTitle: "Login to Akinda",
    ogDescription: "Access your Halal investment portfolio and analysis tools.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/login",
  },

  signUp: {
    title: "Sign Up | Start Your Halal Investment Journey",
    description:
      "Join Akinda and start your Halal investment journey. Access stock analysis, portfolio tools, and expert insights.",
    keywords:
      "akinda signup, halal investment account, create portfolio, join akinda",
    ogTitle: "Sign Up for Akinda",
    ogDescription:
      "Create your account and start investing in Halal stocks today.",
    ogImage: DEFAULT_OG_IMAGE,
    canonical: "https://akinda.io/sign-up",
  },

  // Admin Pages (No Index)
  users: {
    title: "User Management | Akinda Admin",
    description: "Manage users, roles, and permissions for the Akinda platform.",
    keywords: "user management, admin panel, user administration",
    ogTitle: "User Management",
    ogDescription: "Admin panel for managing users and permissions.",
    ogImage: DEFAULT_OG_IMAGE,
  },
};

export type PageSEOKey = keyof typeof PAGE_META_TAGS;

/**
 * Get SEO configuration for a specific page
 */
export const getPageSEO = (pageName: PageSEOKey): PageSEOConfig | null => {
  return PAGE_META_TAGS[pageName] || null;
};

/**
 * Get all page SEO configurations
 */
export const getAllPageSEO = (): Record<string, PageSEOConfig> => {
  return PAGE_META_TAGS;
};

