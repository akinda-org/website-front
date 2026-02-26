import { Spin } from "antd";
import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { Paths } from "../../router/paths";
import { MobileAuthLayout } from "../layouts/MobileAuthLayout";
import { MobileLayout } from "../layouts/MobileLayout";
import { MobileHome } from "../pages/MobileHome";
import { MobileLoginRequiredPage } from "../pages/MobileLoginRequiredPage";
import { MobilePublicRoute } from "./MobilePublicRoute";

export const MobileLoadingSpinner = () => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "200px",
    }}
  >
    <Spin size="large">
      <div style={{ width: 0, height: 0 }} />
    </Spin>
  </div>
);

const Login = lazy(() => import("../../UI/pages/Login"));
const SignUp = lazy(() => import("../../UI/pages/SignUp"));
const VerifyEmail = lazy(() => import("../../UI/pages/VerifyEmail"));
const ForgotPassword = lazy(() => import("../../UI/pages/ForgotPassword"));
const CheckYourEmail = lazy(() => import("../../UI/pages/CheckYourEmail"));
const SetNewPassword = lazy(() => import("../../UI/pages/SetNewPassword"));
const PasswordReset = lazy(() => import("../../UI/pages/PasswordReset"));

export const mobileRouter = createBrowserRouter([
  {
    element: (
      <Suspense fallback={<MobileLoadingSpinner />}>
        <MobileLayout />
      </Suspense>
    ),
    children: [
      {
        path: Paths.HOME,
        element: <MobileHome />,
      },
      {
        path: Paths.DASHBOARD,
        element: <MobileHome />,
      },
      {
        path: Paths.MY_PORTFOLIO,
        element: <MobileLoginRequiredPage />,
      },
      {
        path: Paths.TOP_HALAL_STOCKS,
        element: <MobileLoginRequiredPage />,
      },
      {
        path: Paths.ACADEMY,
        element: <MobileLoginRequiredPage />,
      },
      {
        path: Paths.AKINDA_AI,
        element: <MobileLoginRequiredPage />,
      },
    ],
  },
  {
    element: <MobilePublicRoute />,
    children: [
      {
        element: (
          <Suspense fallback={<MobileLoadingSpinner />}>
            <MobileAuthLayout />
          </Suspense>
        ),
        children: [
          {
            path: Paths.LOGIN,
            element: (
              <Suspense fallback={<MobileLoadingSpinner />}>
                <Login />
              </Suspense>
            ),
          },
          {
            path: Paths.SIGN_UP,
            element: (
              <Suspense fallback={<MobileLoadingSpinner />}>
                <SignUp />
              </Suspense>
            ),
          },
          {
            path: Paths.VERIFY_EMAIL,
            element: (
              <Suspense fallback={<MobileLoadingSpinner />}>
                <VerifyEmail />
              </Suspense>
            ),
          },
          {
            path: Paths.FORGOT_PASSWORD,
            element: (
              <Suspense fallback={<MobileLoadingSpinner />}>
                <ForgotPassword />
              </Suspense>
            ),
          },
          {
            path: Paths.CHECK_YOUREMAIL,
            element: (
              <Suspense fallback={<MobileLoadingSpinner />}>
                <CheckYourEmail />
              </Suspense>
            ),
          },
          {
            path: Paths.SET_NEW_PASSWORD,
            element: (
              <Suspense fallback={<MobileLoadingSpinner />}>
                <SetNewPassword />
              </Suspense>
            ),
          },
          {
            path: Paths.PASSWORD_RESET,
            element: (
              <Suspense fallback={<MobileLoadingSpinner />}>
                <PasswordReset />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
]);
