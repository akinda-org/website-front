import { lazy, Suspense } from "react";
import { lazyWithRetry } from "../utils/lazyWithRetry";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AuthLayout } from "../UI/layouts/AuthLayout";
import { CenteredLayout } from "../UI/layouts/CenteredLayout";
import { Layout } from "../UI/layouts/Layout";
import { PathGenerators, Paths } from "./paths";
import { READY_MADE_PORTFOLIO_HASH } from "../constants";
import { PublicRoute } from "./PublicRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
import { HideSubscriptionsOnIOS } from "./HideSubscriptionsOnIOS";
import {
  AkindaAiRoute,
  BacktestingRoute,
  GamesRoute,
  LoadingSpinner,
  Profile,
  StockReport,
  SupportTickets,
  WebsiteAnalytics,
} from "./router.components";

export { LoadingSpinner };

// Lazy load pages with retry on chunk 404 (after deploy)
const Login = lazyWithRetry(() => import("../UI/pages/Login"));
const InvestingCalculator = lazyWithRetry(
  () => import("../UI/pages/InvestingCalculator"),
);

const Home = lazyWithRetry(() => import("../UI/pages/Home"));
const About = lazyWithRetry(() => import("../UI/pages/About"));
const AboutFounder = lazyWithRetry(() => import("../UI/pages/AboutFounder"));
const OurMission = lazyWithRetry(() => import("../UI/pages/OurMission"));
const ForBusiness = lazyWithRetry(() => import("../UI/pages/ForBusiness"));
const StockScreener = lazyWithRetry(() => import("../UI/pages/StockScreener"));
const Contact = lazyWithRetry(() => import("../UI/pages/Contact"));
const Community = lazyWithRetry(() => import("../UI/pages/Community"));
const PrivacyPolicy = lazyWithRetry(() => import("../UI/pages/PrivacyPolicy"));
const TermsAndConditions = lazyWithRetry(
  () => import("../UI/pages/TermsAndConditions"),
);
const Disclosures = lazyWithRetry(() => import("../UI/pages/Disclosures"));
const ShariahScreeningMethodology = lazyWithRetry(
  () => import("../UI/pages/ShariahScreeningMethodology"),
);
const Users = lazyWithRetry(() => import("../UI/pages/Users"));
const UsersCreate = lazyWithRetry(() => import("../UI/pages/UsersCreate"));
const AdminRolesCreate = lazyWithRetry(
  () => import("../UI/pages/AdminRolesCreate"),
);
const AdminRoles = lazyWithRetry(() => import("../UI/pages/AdminRoles"));
const SignUp = lazyWithRetry(() => import("../UI/pages/SignUp"));
const VerifyEmail = lazyWithRetry(() => import("../UI/pages/VerifyEmail"));
const ForgotPassword = lazyWithRetry(
  () => import("../UI/pages/ForgotPassword"),
);
const CheckYourEmail = lazyWithRetry(
  () => import("../UI/pages/CheckYourEmail"),
);
const SetNewPassword = lazyWithRetry(
  () => import("../UI/pages/SetNewPassword"),
);
const PasswordReset = lazyWithRetry(() => import("../UI/pages/PasswordReset"));
const GoogleExternalAuth = lazyWithRetry(
  () => import("../UI/pages/GoogleExternalAuth"),
);
const PersonalInfo = lazyWithRetry(() => import("../UI/pages/PersonalInfo"));
const StockAnalyses = lazyWithRetry(() => import("../UI/pages/StockAnalyses"));
const TopHalalStock = lazyWithRetry(() => import("../UI/pages/TopHalalStock"));
const ReportDetail = lazyWithRetry(() => import("../UI/pages/ReportDetail"));
const WebinarDetail = lazyWithRetry(() => import("../UI/pages/WebinarDetails"));
const ArticleDetail = lazyWithRetry(() => import("../UI/pages/ArticleDetails"));
const CreateReport = lazyWithRetry(
  () => import("../UI/pages/CreateStockAnalys"),
);
const EditReport = lazyWithRetry(() => import("../UI/pages/EditReport"));
const Reports = lazyWithRetry(() => import("../UI/pages/Reports"));
const Finance = lazyWithRetry(() => import("../UI/pages/Finance"));
const Articles = lazyWithRetry(() => import("../UI/pages/Articles"));
const Webinars = lazyWithRetry(() => import("../UI/pages/Webinar"));
const CreateWebinar = lazyWithRetry(() => import("../UI/pages/CreateWebinar"));
const CreateArticle = lazyWithRetry(() => import("../UI/pages/CreateArticle"));
const Notifications = lazyWithRetry(() => import("../UI/pages/Notifications"));
const CreateNotifications = lazyWithRetry(
  () => import("../UI/pages/CreateNotifications"),
);
const NotificationSettings = lazyWithRetry(
  () => import("../UI/pages/NotificationSettings"),
);
const SubscriptionMatrix = lazyWithRetry(
  () => import("../UI/pages/SubscriptionMatrix"),
);
const PaymentDetails = lazyWithRetry(
  () => import("../UI/pages/PaymentDetails"),
);
const SubscriptionResult = lazyWithRetry(
  () => import("../UI/pages/SubscriptionResult"),
);
const Subscribe = lazyWithRetry(() => import("../UI/pages/Subscribe"));
const Subscriptions = lazyWithRetry(() => import("../UI/pages/Subscriptions"));
const Academy = lazyWithRetry(() => import("../UI/pages/Academy"));
const Portfolios = lazyWithRetry(() => import("../UI/pages/Portfolios"));
const PublicPortfolio = lazyWithRetry(
  () => import("../UI/pages/PublicPortfolio"),
);
const CourseInfo = lazyWithRetry(() => import("../UI/pages/CourseInfo"));
const CourseDashboard = lazyWithRetry(
  () => import("../UI/pages/CourseDashboard"),
);
const MarketNews = lazyWithRetry(() => import("../UI/pages/MarketNews"));
const Summary = lazyWithRetry(() => import("../UI/pages/Summary"));
const NotFound = lazyWithRetry(() => import("../UI/pages/NotFound"));
const TopHalalStockInfo = lazyWithRetry(
  () =>
    import("../UI/pages/TopHalalStock/components/TopHalalStockInfo/TopHalalStockInfo"),
);
const ArticleCategories = lazyWithRetry(
  () => import("../UI/pages/ArticleCategories"),
);
const CreateArticleCategory = lazyWithRetry(
  () => import("../UI/pages/CreateArticleCategory"),
);
const Cards = lazyWithRetry(() => import("../UI/pages/Cards"));
const Promocodes = lazy(() => import("../UI/pages/Promocodes"));
const PromocodesDetail = lazy(
  () => import("../UI/pages/Promocodes/components/PromocodesDetail"),
);
const PromocodesCreate = lazy(
  () => import("../UI/pages/Promocodes/components/PromocodesCreate"),
);

const DashboardPage = lazyWithRetry(() => import("../UI/pages/Dashboard"));

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: Paths.PUBLIC_PORTFOLIO,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <PublicPortfolio />
          </Suspense>
        ),
      },
      {
        path: Paths.PROMOCODES,
        element: (
          <RoleRoute roles={["super-admin", "admin"]}>
            <Suspense fallback={<LoadingSpinner />}>
              <Promocodes />
            </Suspense>
          </RoleRoute>
        ),
      },
      {
        path: Paths.PROMOCODES_DETAILS_ID,
        element: (
          <RoleRoute roles={["super-admin", "admin"]}>
            <Suspense fallback={<LoadingSpinner />}>
              <PromocodesDetail />
            </Suspense>
          </RoleRoute>
        ),
      },
      {
        path: Paths.PROMOCODES_CREATE,
        element: (
          <RoleRoute roles={["super-admin", "admin"]}>
            <Suspense fallback={<LoadingSpinner />}>
              <PromocodesCreate />
            </Suspense>
          </RoleRoute>
        ),
      },
      {
        path: Paths.PROMOCODES_CREATE_ID,
        element: (
          <RoleRoute roles={["super-admin", "admin"]}>
            <Suspense fallback={<LoadingSpinner />}>
              <PromocodesCreate />
            </Suspense>
          </RoleRoute>
        ),
      },
      {
        path: Paths.SUBSCRIBE_PLAN_TYPE,
        element: (
          <HideSubscriptionsOnIOS>
            <Suspense fallback={<LoadingSpinner />}>
              <Subscribe />
            </Suspense>
          </HideSubscriptionsOnIOS>
        ),
      },
      {
        path: Paths.HOME,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Home />
          </Suspense>
        ),
      },
      {
        path: Paths.ABOUT_US,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <About />
          </Suspense>
        ),
      },
      {
        path: Paths.ABOUT_FOUNDER,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <AboutFounder />
          </Suspense>
        ),
      },
      {
        path: Paths.OUR_MISSION,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <OurMission />
          </Suspense>
        ),
      },
      {
        path: Paths.STOCK_SCREENER,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <StockScreener />
          </Suspense>
        ),
      },
      {
        path: Paths.FOR_BUSINESS,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <ForBusiness />
          </Suspense>
        ),
      },
      {
        path: Paths.CONTACT,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Contact />
          </Suspense>
        ),
      },
      {
        path: Paths.COMMUNITY,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Community />
          </Suspense>
        ),
      },
      {
        path: Paths.PRIVACY_POLICY,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <PrivacyPolicy />
          </Suspense>
        ),
      },
      {
        path: Paths.TERMS_AND_CONDITIONS,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <TermsAndConditions />
          </Suspense>
        ),
      },
      {
        path: Paths.DISCLOSURES,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Disclosures />
          </Suspense>
        ),
      },
      {
        path: Paths.SHARIAH_SCREENING_METHODOLOGY,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <ShariahScreeningMethodology />
          </Suspense>
        ),
      },
      {
        path: Paths.SUMMARY,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Summary />
          </Suspense>
        ),
      },
      {
        path: Paths.SYMBOL,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <TopHalalStockInfo />
          </Suspense>
        ),
      },
      {
        path: Paths.MARKET_NEWS,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <MarketNews />
          </Suspense>
        ),
      },
      {
        path: Paths.TOP_HALAL_STOCKS,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <TopHalalStock />
          </Suspense>
        ),
      },
      {
        path: Paths.STOCK_ANALYSES,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <StockAnalyses />
          </Suspense>
        ),
      },
      {
        path: Paths.SCREENING,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <StockAnalyses />
          </Suspense>
        ),
      },
      {
        path: Paths.INSIDER_BY_SECTOR,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <StockAnalyses />
          </Suspense>
        ),
      },
      {
        path: Paths.DIVIDEND,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <StockAnalyses />
          </Suspense>
        ),
      },
      {
        path: Paths.INVESTING_CALCULATOR,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <InvestingCalculator />
          </Suspense>
        ),
      },
      {
        path: Paths.MY_PORTFOLIO,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Portfolios />
          </Suspense>
        ),
      },
      {
        path: Paths.READY_MADE_PORTFOLIO,
        element: (
          <Navigate
            to={PathGenerators.PUBLIC_PORTFOLIO(READY_MADE_PORTFOLIO_HASH)}
            replace
          />
        ),
      },
      {
        path: Paths.PORTFOLIO_BACKTESTING,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <StockAnalyses />
          </Suspense>
        ),
      },
      {
        path: Paths.PORTFOLIO_TRACKING,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <StockAnalyses />
          </Suspense>
        ),
      },
      {
        path: Paths.AKINDA_AI,
        element: <AkindaAiRoute />,
      },
      {
        path: Paths.BACKTESTING,
        element: <BacktestingRoute />,
      },
      {
        path: Paths.GAMES,
        element: <GamesRoute />,
      },
      {
        path: Paths.ARTICLES,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Articles />
          </Suspense>
        ),
      },
      {
        path: Paths.ARTICLE_DETAIL,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <ArticleDetail />
          </Suspense>
        ),
      },
      {
        path: Paths.ACADEMY,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Academy />
          </Suspense>
        ),
      },
      {
        path: Paths.COURSE_INFO_ID,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <CourseInfo />
          </Suspense>
        ),
      },
      {
        path: Paths.COURSE_DASHBOARD_ID,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <CourseDashboard />
          </Suspense>
        ),
      },
      {
        path: Paths.WEBINARS,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <Webinars />
          </Suspense>
        ),
      },
      {
        path: Paths.WEBINAR_DETAIL_ID,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <WebinarDetail />
          </Suspense>
        ),
      },
    ],
  },
  {
    element: <PublicRoute />,
    children: [
      {
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <AuthLayout />
          </Suspense>
        ),
        children: [
          {
            path: Paths.LOGIN,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <Login />
              </Suspense>
            ),
          },
          {
            path: Paths.SIGN_UP,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <SignUp />
              </Suspense>
            ),
          },
          {
            path: Paths.VERIFY_EMAIL,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <VerifyEmail />
              </Suspense>
            ),
          },
        ],
      },
      {
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <CenteredLayout />
          </Suspense>
        ),
        children: [
          {
            path: Paths.FORGOT_PASSWORD,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <ForgotPassword />
              </Suspense>
            ),
          },
          {
            path: Paths.CHECK_YOUREMAIL,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <CheckYourEmail />
              </Suspense>
            ),
          },
          {
            path: Paths.SET_NEW_PASSWORD,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <SetNewPassword />
              </Suspense>
            ),
          },
          {
            path: Paths.PASSWORD_RESET,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <PasswordReset />
              </Suspense>
            ),
          },
          {
            path: Paths.GOOGLE_EXTERNAL_AUTH,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <GoogleExternalAuth />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          {
            path: Paths.DASHBOARD,
            element: (
              <RoleRoute roles={["super-admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <DashboardPage />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.USERS,
            element: (
              <RoleRoute roles={["super-admin", "admin", "support"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Users />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.USERS_CREATE,
            element: (
              <RoleRoute roles={["super-admin", "admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <UsersCreate />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.USERS_DETAILS_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <UsersCreate />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.PROFILE,
            element: (
              <RoleRoute roles={["super-admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Profile />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ADMIN_ROLES,
            element: (
              <RoleRoute roles={["super-admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <AdminRoles />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ADMIN_ROLES_CREATE,
            element: (
              <RoleRoute roles={["super-admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <AdminRolesCreate />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ADMIN_ROLES_DETAILS_ID,
            element: (
              <RoleRoute roles={["super-admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <AdminRolesCreate />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.SUBSCRIPTIONS,
            element: (
              <HideSubscriptionsOnIOS>
                <RoleRoute roles={["super-admin", "admin", "user"]}>
                  <Suspense fallback={<LoadingSpinner />}>
                    <Subscriptions />
                  </Suspense>
                </RoleRoute>
              </HideSubscriptionsOnIOS>
            ),
          },
          {
            path: Paths.SUBSCRIPTION_MATRIX,
            element: (
              <HideSubscriptionsOnIOS>
                <RoleRoute roles={["super-admin"]}>
                  <Suspense fallback={<LoadingSpinner />}>
                    <SubscriptionMatrix />
                  </Suspense>
                </RoleRoute>
              </HideSubscriptionsOnIOS>
            ),
          },
          {
            path: Paths.PAYMENT_DETAILS,
            element: (
              <HideSubscriptionsOnIOS>
                <Suspense fallback={<LoadingSpinner />}>
                  <PaymentDetails />
                </Suspense>
              </HideSubscriptionsOnIOS>
            ),
          },
          {
            path: Paths.SUBSCRIPTION_RESULT,
            element: (
              <HideSubscriptionsOnIOS>
                <Suspense fallback={<LoadingSpinner />}>
                  <SubscriptionResult />
                </Suspense>
              </HideSubscriptionsOnIOS>
            ),
          },
          {
            path: Paths.WEBSITE_ANALYTICS,
            element: (
              <RoleRoute roles={["super-admin", "admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <WebsiteAnalytics />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.STOCK_ANALYSES,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <StockAnalyses />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.STOCK_REPORT,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <StockReport />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.PORTFOLIOS,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor", "user"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Portfolios />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.FINANCE,
            element: (
              <RoleRoute roles={["super-admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Finance />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ARTICLES,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Articles />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ARTICLES_CREATE,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateArticle />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ARTICLES_CREATE_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateArticle />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.WEBINAR_DETAIL_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin", "user", "analitik"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <WebinarDetail />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.WEBINARS,
            element: (
              <RoleRoute roles={["super-admin", "admin", "user", "analitik"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Webinars />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.WEBINARS_CREATE,
            element: (
              <RoleRoute roles={["super-admin", "admin", "analitik"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateWebinar />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.WEBINARS_CREATE_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin", "analitik"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateWebinar />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.SUPPORT_TICKETS,
            element: (
              <RoleRoute roles={["super-admin", "admin", "support", "user"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <SupportTickets />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.NOTIFICATIONS,
            element: (
              <RoleRoute roles={["super-admin", "user", "admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Notifications />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.NOTIFICATIONS_CREATE,
            element: (
              <RoleRoute roles={["super-admin", "admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateNotifications />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.NOTIFICATIONS_DETAILS_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateNotifications />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.NOTIFICATIONS_SETTINGS,
            element: (
              <RoleRoute roles={["super-admin", "admin"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <NotificationSettings />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.PERSONAL_INFO,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <PersonalInfo />
              </Suspense>
            ),
          },
          {
            path: Paths.MY_CARDS,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <Cards />
              </Suspense>
            ),
          },
          {
            path: Paths.TOP_HALAL_STOCKS,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <TopHalalStock />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.REPORT_DETAIL_ID,
            element: (
              <RoleRoute roles={["admin", "super-admin", "user", "analitik"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <ReportDetail />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.EDIT_REPORT_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <EditReport />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ARTICLE_DETAIL,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <ArticleDetail />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ARTICLE_CATEGORIES,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <ArticleCategories />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ARTICLE_CATEGORIES_CREATE,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateArticleCategory />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.ARTICLE_CATEGORIES_CREATE_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateArticleCategory />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.REPORTS,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <Reports />
              </Suspense>
            ),
          },
          {
            path: Paths.REPORTS_CREATE,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <CreateReport />
              </Suspense>
            ),
          },
          {
            path: Paths.CREATE_REPORT_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin", "editor"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateReport />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.REPORTS_DETAILS_ID,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <ReportDetail />
              </Suspense>
            ),
          },
          {
            path: Paths.CREATE_REPORT,
            element: (
              <Suspense fallback={<LoadingSpinner />}>
                <CreateReport />
              </Suspense>
            ),
          },
          {
            path: Paths.ACADEMY,
            element: (
              <RoleRoute roles={["super-admin", "admin", "support"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Academy />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.COURSE_INFO_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin", "support"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CourseInfo />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.COURSES_DETAIL_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin", "support"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <WebinarDetail />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.COURSES_CREATE_ID,
            element: (
              <RoleRoute roles={["super-admin", "admin", "support"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateWebinar />
                </Suspense>
              </RoleRoute>
            ),
          },
          {
            path: Paths.COURSES_CREATE,
            element: (
              <RoleRoute roles={["super-admin", "admin", "support"]}>
                <Suspense fallback={<LoadingSpinner />}>
                  <CreateWebinar />
                </Suspense>
              </RoleRoute>
            ),
          },
        ],
      },
    ],
  },
  {
    path: Paths.NOT_FOUND,
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <NotFound />
      </Suspense>
    ),
  },
]);
