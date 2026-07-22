import * as amplitude from "@amplitude/unified";

/** Amplitude project API key. Set via `VITE_AMPLITUDE_API_KEY` env var (see `.env.example`). */
const AMPLITUDE_API_KEY = import.meta.env.VITE_AMPLITUDE_API_KEY ?? "";

let initStarted = false;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/** Initialize Amplitude Analytics and Session Replay once per app lifecycle (client-only). */
export function initAmplitude(): void {
  if (!isBrowser() || initStarted) return;

  if (!AMPLITUDE_API_KEY) {
    if (import.meta.env.DEV) {
      console.warn(
        "[amplitude] VITE_AMPLITUDE_API_KEY is not set. Analytics tracking is disabled (see .env.example).",
      );
    }
    return;
  }

  initStarted = true;

  void amplitude.initAll(AMPLITUDE_API_KEY, {
    analytics: { autocapture: true },
    sessionReplay: { sampleRate: 1 },
  });
}

export function trackEvent(
  eventName: string,
  eventProperties?: Record<string, unknown>,
): void {
  if (!isBrowser() || !initStarted) return;
  amplitude.track(eventName, eventProperties);
}

export function trackPageView(path: string): void {
  trackEvent("Page Viewed", { path });
}

export function setAmplitudeUserId(userId: string | undefined): void {
  if (!isBrowser() || !initStarted) return;
  amplitude.setUserId(userId);
}

export function resetAmplitudeUser(): void {
  if (!isBrowser() || !initStarted) return;
  amplitude.reset();
}

export type SubscriptionPlanAction = "start" | "upgrade" | "downgrade";

export function trackSubscriptionPlansViewed(): void {
  trackEvent("Subscription Plans Viewed");
}

export function trackSubscriptionPlanSelected(properties: {
  plan_id: number;
  plan_name: string;
  action: SubscriptionPlanAction;
  price: number;
}): void {
  trackEvent("Subscription Plan Selected", properties);
}

export function trackSubscriptionCheckoutViewed(properties: {
  plan_id: number;
  plan_name: string;
  price: number;
}): void {
  trackEvent("Subscription Checkout Viewed", properties);
}

export function trackSubscriptionCheckoutStarted(properties: {
  plan_id: number;
  plan_name: string;
  price: number;
}): void {
  trackEvent("Subscription Checkout Started", properties);
}

export function trackSubscriptionPaymentSubmitted(properties: {
  plan_id: number;
  plan_name: string;
  price: number;
  has_promocode: boolean;
}): void {
  trackEvent("Subscription Payment Submitted", properties);
}

export function trackSubscriptionCompleted(properties: {
  plan_id: number;
  plan_name: string;
  price: number;
}): void {
  trackEvent("Subscription Completed", properties);
}

export function trackSubscriptionFailed(properties: {
  plan_id: number;
  plan_name: string;
  price: number;
  error_message?: string;
}): void {
  trackEvent("Subscription Failed", properties);
}
