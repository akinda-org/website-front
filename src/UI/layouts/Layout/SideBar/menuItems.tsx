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
  PieChartIcon,
  PresentationIcon,
  SertificateIcon,
  UsersIcon,
  UsersUpIcon,
  YoutubeIcon,
  ZapIcon,
} from "../../../../assets/icons";
import { PathGenerators, Paths } from "../../../../router/paths";
import { READY_MADE_PORTFOLIO_HASH } from "../../../../constants";
import type { MenuItem } from "./Menu";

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
export const dashboardMenuItem: MenuItem = {
  key: Paths.DASHBOARD,
  labelKey: "nav.dashboard",
  icon: <BarChartSquareIcon />,
};

export const usersMenuItem: MenuItem = {
  key: Paths.USERS,
  labelKey: "nav.users",
  icon: <UsersIcon />,
};

export const adminRolesMenuItem: MenuItem = {
  key: Paths.ADMIN_ROLES,
  labelKey: "nav.adminRoles",
  icon: <UsersUpIcon />,
};

export const subscriptionsMenuItem: MenuItem = {
  key: Paths.SUBSCRIPTIONS,
  labelKey: "nav.subscriptions",
  icon: <CheckVerifiedIcon />,
};

export const subscriptionMatrixMenuItem: MenuItem = {
  key: Paths.SUBSCRIPTION_MATRIX,
  labelKey: "nav.subscriptionMatrix",
  icon: <CheckVerifiedIcon />,
};

export const stockAnalysesMenuItem: MenuItem = {
  key: Paths.STOCK_ANALYSES,
  labelKey: "nav.stockAnalyses",
  icon: <PieChartIcon />,
};

export const topHalalStocksMenuItem: MenuItem = {
  key: Paths.TOP_HALAL_STOCKS,
  labelKey: "nav.topHalalStocks",
  icon: <BarChartSquareIcon />,
};

export const portfoliosMenuItem: MenuItem = {
  key: Paths.PORTFOLIOS,
  labelKey: "nav.portfoliosPreMade",
  icon: <BriefCaseIcon />,
};

export const readyMadePortfolioMenuItem: MenuItem = {
  key: PathGenerators.PUBLIC_PORTFOLIO(READY_MADE_PORTFOLIO_HASH),
  labelKey: "nav.readyMadePortfolio",
  icon: <BriefCaseIcon />,
};

export const academyMenuItem: MenuItem = {
  key: Paths.ACADEMY,
  labelKey: "nav.akindaAcademy",
  icon: <BookOpenIcon />,
};

export const articlesMenuItem: MenuItem = {
  key: Paths.ARTICLES,
  labelKey: "nav.articles",
  icon: <SertificateIcon />,
};

export const articleCategoriesMenuItem: MenuItem = {
  key: Paths.ARTICLE_CATEGORIES,
  labelKey: "nav.articleCategories",
  icon: <CategoryIcon />,
};

export const webinarsMenuItem: MenuItem = {
  key: Paths.WEBINARS,
  labelKey: "nav.webinars",
  icon: <YoutubeIcon />,
};

export const supportTicketsMenuItem: MenuItem = {
  key: Paths.SUPPORT_TICKETS,
  labelKey: "nav.supportTickets",
  icon: <HelpCircleIcon />,
};

export const notificationsMenuItem: MenuItem = {
  key: Paths.NOTIFICATIONS,
  labelKey: "nav.notifications",
  icon: <BellIcon />,
};

export const homeMenuItem: MenuItem = {
  key: Paths.HOME,
  labelKey: "nav.home",
  icon: <HomeIcon />,
};

export const marketNewsMenuItem: MenuItem = {
  key: Paths.MARKET_NEWS,
  labelKey: "nav.marketNews",
  icon: <ZapIcon />,
};

export const stockScreenerMenuItem: MenuItem = {
  key: Paths.STOCK_SCREENER,
  labelKey: "nav.stockScreener",
  icon: <PresentationIcon />,
};

export const screeningMenuItem: MenuItem = {
  key: Paths.SCREENING,
  labelKey: "nav.screening",
  icon: <PresentationIcon />,
};

export const insiderBySectorMenuItem: MenuItem = {
  key: Paths.INSIDER_BY_SECTOR,
  labelKey: "nav.insiderBySector",
  icon: <BarLineChartDottedIcon />,
};

export const dividendMenuItem: MenuItem = {
  key: Paths.DIVIDEND,
  labelKey: "nav.dividend",
  icon: <PieChartIcon />,
};

export const investingCalculatorMenuItem: MenuItem = {
  key: Paths.INVESTING_CALCULATOR,
  labelKey: "nav.investingCalculator",
  icon: <CalculatorIcon />,
};

export const myPortfolioMenuItem: MenuItem = {
  key: Paths.MY_PORTFOLIO,
  labelKey: "nav.myPortfolio",
  icon: <BriefCaseIcon />,
};

export const portfolioTrackingMenuItem: MenuItem = {
  key: Paths.PORTFOLIO_TRACKING,
  labelKey: "nav.portfolioTracking",
  icon: <BriefCaseLinesIcon />,
};

export const portfolioBacktestingMenuItem: MenuItem = {
  key: Paths.PORTFOLIO_BACKTESTING,
  labelKey: "nav.portfolioBacktesting",
  icon: <BeakerIcon />,
};

export const akindaAiMenuItem: MenuItem = {
  key: Paths.AKINDA_AI,
  labelKey: "nav.akindaAi",
  icon: <BeakerIcon />,
};

export const gamesMenuItem: MenuItem = {
  key: Paths.GAMES,
  labelKey: "nav.games",
  icon: <ZapIcon />,
};

export const communityMenuItem: MenuItem = {
  key: Paths.COMMUNITY,
  labelKey: "nav.community",
  icon: <UsersIcon />,
};

export const backtestingMenuItem: MenuItem = {
  key: Paths.BACKTESTING,
  labelKey: "nav.backtesting",
  icon: <BarLineChartDottedIcon />,
};

// Promo codes icon
const PromocodeIcon = () => (
  <img src="/promocode.svg" alt="Promo codes" width={20} height={20} />
);

export const promocodesMenuItem = {
  key: Paths.PROMOCODES,
  labelKey: "nav.promocodes",
  icon: <PromocodeIcon />,
};

export const financeMenuItem: MenuItem = {
  key: Paths.FINANCE,
  labelKey: "nav.finance",
  icon: <PieChartIcon />,
};

const superAdminMenu = [
  [
    homeMenuItem,
    dashboardMenuItem,
    usersMenuItem,
    adminRolesMenuItem,
    subscriptionsMenuItem,
    subscriptionMatrixMenuItem,
    promocodesMenuItem,
    financeMenuItem,
  ],
  [stockAnalysesMenuItem, topHalalStocksMenuItem, stockScreenerMenuItem, myPortfolioMenuItem],
  [academyMenuItem, articlesMenuItem, articleCategoriesMenuItem],
  [webinarsMenuItem, notificationsMenuItem],
  [akindaAiMenuItem, gamesMenuItem, communityMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
];

export const menuItems = {
  "super-admin": superAdminMenu,
  owner: superAdminMenu,
  admin: [
    [
      dashboardMenuItem,
      marketNewsMenuItem,
      usersMenuItem,
      subscriptionsMenuItem,
    ],
    [stockAnalysesMenuItem, topHalalStocksMenuItem, stockScreenerMenuItem, myPortfolioMenuItem],
    [academyMenuItem, articlesMenuItem, articleCategoriesMenuItem],
    [webinarsMenuItem, supportTicketsMenuItem, notificationsMenuItem],
    [akindaAiMenuItem, gamesMenuItem, communityMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  editor: [
    [
      stockAnalysesMenuItem,
      marketNewsMenuItem,
      topHalalStocksMenuItem,
      stockScreenerMenuItem,
      portfoliosMenuItem,
      readyMadePortfolioMenuItem,
      articlesMenuItem,
      articleCategoriesMenuItem,
    ],
    [articlesMenuItem, articleCategoriesMenuItem],
    [akindaAiMenuItem, gamesMenuItem, communityMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  analitik: [
    [
      homeMenuItem,
      marketNewsMenuItem,
      topHalalStocksMenuItem,
      stockScreenerMenuItem,
      stockAnalysesMenuItem,
      myPortfolioMenuItem,
      readyMadePortfolioMenuItem,
      academyMenuItem,
      articlesMenuItem,
      webinarsMenuItem,
    ],
    [akindaAiMenuItem, gamesMenuItem, communityMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  support: [
    [
      academyMenuItem,
      marketNewsMenuItem,
      stockScreenerMenuItem,
      supportTicketsMenuItem,
      usersMenuItem,
    ],
    [akindaAiMenuItem, gamesMenuItem, communityMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  user: [
    [
      homeMenuItem,
      topHalalStocksMenuItem,
      stockScreenerMenuItem,
      stockAnalysesMenuItem,
      myPortfolioMenuItem,
      readyMadePortfolioMenuItem,
      academyMenuItem,
      articlesMenuItem,
      webinarsMenuItem,
      subscriptionsMenuItem,
    ],
    [akindaAiMenuItem, gamesMenuItem, communityMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
  unauthorized: [
    [
      homeMenuItem,
      topHalalStocksMenuItem,
      stockScreenerMenuItem,
      stockAnalysesMenuItem,
      myPortfolioMenuItem,
      readyMadePortfolioMenuItem,
      academyMenuItem,
      articlesMenuItem,
      webinarsMenuItem,
    ],
    [akindaAiMenuItem, gamesMenuItem, communityMenuItem, backtestingMenuItem, investingCalculatorMenuItem],
  ],
};

const IOS_HIDDEN_MENU_KEYS = new Set<string>([
  Paths.SUBSCRIPTIONS,
  Paths.SUBSCRIPTION_MATRIX,
]);

/**
 * Role menu groups with subscription entries removed (for iOS App Store compliance).
 */
export const getMenuItemsForRole = (
  roleName: string | undefined,
  options?: { hideSubscriptions?: boolean },
): MenuItem[][] => {
  const roleKey =
    (roleName as keyof typeof menuItems) in menuItems
      ? (roleName as keyof typeof menuItems)
      : "unauthorized";
  const groups = menuItems[roleKey] ?? menuItems.unauthorized;

  if (!options?.hideSubscriptions) {
    return groups;
  }

  return groups
    .map((group) => group.filter((item) => !IOS_HIDDEN_MENU_KEYS.has(item.key)))
    .filter((group) => group.length > 0);
};
