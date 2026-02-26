import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../api/auth/AuthProvider";
import { Paths } from "../../router/paths";

export const MobileProtectedRoute = () => {
  const { token } = useAuth();

  if (token) {
    return <Outlet />;
  }
  return <Navigate to={Paths.LOGIN} replace />;
};
