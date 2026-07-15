import { Navigate } from "react-router-dom";
import { useIsIOS } from "../hooks/useIsIOS";
import { Paths } from "./paths";

interface HideSubscriptionsOnIOSProps {
  children: React.ReactNode;
}

/** Blocks subscription / payment routes on iOS devices. */
export const HideSubscriptionsOnIOS = ({
  children,
}: HideSubscriptionsOnIOSProps) => {
  const isIOS = useIsIOS();
  if (isIOS) {
    return <Navigate to={Paths.HOME} replace />;
  }
  return <>{children}</>;
};
