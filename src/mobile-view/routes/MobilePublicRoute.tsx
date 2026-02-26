import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../api/auth/AuthProvider";
import { Paths } from "../../router/paths";

export const MobilePublicRoute = () => {
  const { token } = useAuth();

  return token ? <Navigate to={Paths.HOME} replace /> : <Outlet />;
};
