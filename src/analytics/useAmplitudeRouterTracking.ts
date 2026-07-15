import { useEffect } from "react";
import { router } from "../router/router";
import { trackPageView } from "./amplitude";

/** Tracks route changes as Amplitude page-view events (client-only). */
export function useAmplitudeRouterTracking(): void {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const trackCurrentLocation = () => {
      const { pathname, search } = window.location;
      trackPageView(`${pathname}${search}`);
    };

    trackCurrentLocation();

    return router.subscribe(() => {
      trackCurrentLocation();
    });
  }, []);
}
