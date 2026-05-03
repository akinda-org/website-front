import Icon from "@ant-design/icons";
import {
  BarChartSquareIcon,
  BarLineChartDottedIcon,
  BeakerIcon,
  BellIcon,
  BookOpenIcon,
  BriefCaseIcon,
  BriefCaseLinesIcon,
  CalculatorIcon,
  CheckVerifiedIcon,
  HelpCircleIcon,
  HomeIcon,
  LineChartUpIcon,
  LineChartUpSquareIcon,
  PieChartIcon,
  PresentationIcon,
  SertificateIcon,
  UsersIcon,
  UsersUpIcon,
  YoutubeIcon,
  ZapIcon,
} from "../../../../assets/icons";
import { Paths } from "../../../../router/paths";

// Simple folder icon for categories
const FolderIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M2.5 5.83333C2.5 4.91286 3.24619 4.16667 4.16667 4.16667H8.33333L10 6.66667H15.8333C16.7538 6.66667 17.5 7.41286 17.5 8.33333V15.8333C17.5 16.7538 16.7538 17.5 15.8333 17.5H4.16667C3.24619 17.5 2.5 16.7538 2.5 15.8333V5.83333Z"
      stroke="#A4A7AE"
      strokeWidth="1.67"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CategoryIcon = () => <Icon component={FolderIcon} />;

// Super Admin Menu Items
export const dashboardMenuItem = {
  key: Paths.DASHBOARD,
  label: "Dashboard",
  icon: <BarChartSquareIcon />,
};

export const usersMenuItem = {
  key: Paths.USERS,
  label: "Users",
  icon: <UsersIcon />,
};

export const adminRolesMenuItem = {
  key: Paths.ADMIN_ROLES,
  label: "Admin Roles",
  icon: <UsersUpIcon />,
};

export const subscriptionsMenuItem = {
  key: Paths.SUBSCRIPTIONS,
  label: "Subscriptions",
  icon: <CheckVerifiedIcon />,
};

export const subscriptionMatrixMenuItem = {
  key: Paths.SUBSCRIPTION_MATRIX,
  label: "Subscription Matrix",
  icon: <CheckVerifiedIcon />,
};

export const websiteAnalyticsMenuItem = {
  key: Paths.WEBSITE_ANALYTICS,
  label: "Website Analytics",
  icon: <LineChartUpIcon />,
};

export const stockAnalysesMenuItem = {
  key: Paths.STOCK_ANALYSES,
  label: "Stock Analyses",
  icon: <PieChartIcon />,
};

export const stockReportMenuItem = {
  key: Paths.STOCK_REPORT,
  label: "Stock Report",
  icon: <LineChartUpSquareIcon />,
};

export const topHalalStocksMenuItem = {
  key: Paths.TOP_HALAL_STOCKS,
  label: "Top Halal Stocks",
  icon: <BarChartSquareIcon />,
};

export const portfoliosMenuItem = {
  key: Paths.PORTFOLIOS,
  label: "Portfolios (pre-made)",
  icon: <BriefCaseIcon />,
};

export const readyMadePortfolioMenuItem = {
  key: Paths.READY_MADE_PORTFOLIO,
  label: "Ready made portfolio",
  icon: <BriefCaseIcon />,
};

export const financeMenuItem = {
  key: Paths.FINANCE,
  label: "Finance",
  icon: <BarLineChartDottedIcon />,
};

export const academyMenuItem = {
  key: Paths.ACADEMY,
  label: "Akinda Academy",
  icon: <BookOpenIcon />,
};

export const articlesMenuItem = {
  key: Paths.ARTICLES,
  label: "Articles",
  icon: <SertificateIcon />,
};

export const articleCategoriesMenuItem = {
  key: Paths.ARTICLE_CATEGORIES,
  label: "Article Categories",
  icon: <CategoryIcon />,
};

export const webinarsMenuItem = {
  key: Paths.WEBINARS,
  label: "Webinars",
  icon: <YoutubeIcon />,
};

export const supportTicketsMenuItem = {
  key: Paths.SUPPORT_TICKETS,
  label: "Support Tickets",
  icon: <HelpCircleIcon />,
};

export const notificationsMenuItem = {
  key: Paths.NOTIFICATIONS,
  label: "Notifications",
  icon: <BellIcon />,
};

export const homeMenuItem = {
  key: Paths.HOME,
  label: "Home",
  icon: <HomeIcon />,
};

export const marketNewsMenuItem = {
  key: Paths.MARKET_NEWS,
  label: "Market News",
  icon: <ZapIcon />,
};

export const screeningMenuItem = {
  key: Paths.SCREENING,
  label: "Screening",
  icon: <PresentationIcon />,
};

export const insiderBySectorMenuItem = {
  key: Paths.INSIDER_BY_SECTOR,
  label: "Insider By Sector",
  icon: <BarLineChartDottedIcon />,
};

export const dividendMenuItem = {
  key: Paths.DIVIDEND,
  label: "Dividend",
  icon: <PieChartIcon />,
};

export const investingCalculatorMenuItem = {
  key: Paths.INVESTING_CALCULATOR,
  label: "Investing Calculator",
  icon: <CalculatorIcon />,
};

export const myPortfolioMenuItem = {
  key: Paths.MY_PORTFOLIO,
  label: "My Portfolio",
  icon: <BriefCaseIcon />,
};

export const portfolioTrackingMenuItem = {
  key: Paths.PORTFOLIO_TRACKING,
  label: "Portfolio Tracking",
  icon: <BriefCaseLinesIcon />,
};

export const portfolioBacktestingMenuItem = {
  key: Paths.PORTFOLIO_BACKTESTING,
  label: "Portfolio Backtesting",
  icon: <BeakerIcon />,
};

export const akindaAiMenuItem = {
  key: Paths.AKINDA_AI,
  label: "Akinda AI",
  icon: <BeakerIcon />,
};

export const backtestingMenuItem = {
  key: Paths.BACKTESTING,
  label: "Backtesting",
  icon: <BeakerIcon />,
};

// Promo codes icon
const PromocodeIcon = () => (
  <img src="/promocode.svg" alt="Promo codes" width={20} height={20} />
);

export const promocodesMenuItem = {
  key: Paths.PROMOCODES,
  label: "Promo codes",
  icon: <PromocodeIcon />,
};

export const menuItems = {
  "super-admin": [
    [
      homeMenuItem,
      dashboardMenuItem,
      marketNewsMenuItem,
      usersMenuItem,
      adminRolesMenuItem,
      subscriptionsMenuItem,
      subscriptionMatrixMenuItem,
      promocodesMenuItem,
      websiteAnalyticsMenuItem,
    ],
    [
      stockAnalysesMenuItem,
      stockReportMenuItem,
      topHalalStocksMenuItem,
      myPortfolioMenuItem,
      readyMadePortfolioMenuItem,
    ],
    [financeMenuItem],
    [academyMenuItem, articlesMenuItem, articleCategoriesMenuItem],
    [webinarsMenuItem, supportTicketsMenuItem, notificationsMenuItem],
    [akindaAiMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  admin: [
    [
      dashboardMenuItem,
      marketNewsMenuItem,
      usersMenuItem,
      subscriptionsMenuItem,
      websiteAnalyticsMenuItem,
    ],
    [
      stockAnalysesMenuItem,
      stockReportMenuItem,
      topHalalStocksMenuItem,
      myPortfolioMenuItem,
      readyMadePortfolioMenuItem,
    ],
    [academyMenuItem, articlesMenuItem, articleCategoriesMenuItem],
    [
      webinarsMenuItem,
      supportTicketsMenuItem,
      notificationsMenuItem,
      promocodesMenuItem,
    ],
    [akindaAiMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  editor: [
    [
      stockAnalysesMenuItem,
      marketNewsMenuItem,
      stockReportMenuItem,
      topHalalStocksMenuItem,
      portfoliosMenuItem,
      readyMadePortfolioMenuItem,
      articlesMenuItem,
      articleCategoriesMenuItem,
    ],
    [articlesMenuItem, articleCategoriesMenuItem],
    [akindaAiMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  analitik: [
    [
      homeMenuItem,
      marketNewsMenuItem,
      topHalalStocksMenuItem,
      stockAnalysesMenuItem,
      myPortfolioMenuItem,
      readyMadePortfolioMenuItem,
      articlesMenuItem,
    ],
    [akindaAiMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  support: [
    [
      academyMenuItem,
      marketNewsMenuItem,
      supportTicketsMenuItem,
      usersMenuItem,
    ],
    [akindaAiMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  user: [
    [
      homeMenuItem,
      marketNewsMenuItem,
      topHalalStocksMenuItem,
      stockAnalysesMenuItem,
      myPortfolioMenuItem,
      readyMadePortfolioMenuItem,
      articlesMenuItem,
      webinarsMenuItem,
      subscriptionsMenuItem,
    ],
    [akindaAiMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  unauthorized: [
    [
      homeMenuItem,
      marketNewsMenuItem,
      topHalalStocksMenuItem,
      stockAnalysesMenuItem,
      myPortfolioMenuItem,
      readyMadePortfolioMenuItem,
      articlesMenuItem,
      webinarsMenuItem,
    ],
    [akindaAiMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
};
