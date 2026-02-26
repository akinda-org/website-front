import { MobileLoginRequired } from "../../components/MobileLoginRequired";

/**
 * Placeholder page for protected mobile routes (Portfolio, Discover, Community, Signals).
 * Shows "Please login to access this content" with Login button when user has no token.
 * Real content can be added later for authenticated users.
 */
export const MobileLoginRequiredPage = () => {
  return <MobileLoginRequired />;
};
