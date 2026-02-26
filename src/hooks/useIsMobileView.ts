import { useState, useEffect } from "react";

const MOBILE_VIEW_BREAKPOINT = 768;

/**
 * Returns true when viewport width is below the md breakpoint (768px).
 * Used to switch between desktop and mobile routers in App.
 */
export const useIsMobileView = () => {
  const [isMobileView, setIsMobileView] = useState(
    () => typeof window !== "undefined" && window.innerWidth < MOBILE_VIEW_BREAKPOINT
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${MOBILE_VIEW_BREAKPOINT - 1}px)`
    );

    const handleChange = (e: MediaQueryListEvent) => {
      setIsMobileView(e.matches);
    };

    setIsMobileView(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return isMobileView;
};
