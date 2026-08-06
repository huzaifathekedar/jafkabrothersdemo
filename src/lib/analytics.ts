/**
 * Analytics integration points.
 *
 * Tracking IDs are read from environment variables so the client can supply
 * their own accounts later without any code change. Until an ID is provided,
 * nothing is loaded and no tracking requests are made.
 *
 * Set these as project environment variables when the client provides them:
 *   VITE_GA_MEASUREMENT_ID       -> Google Analytics 4 (e.g. G-XXXXXXXXXX)
 *   VITE_GSC_VERIFICATION        -> Google Search Console HTML verification token
 *   VITE_META_PIXEL_ID           -> Meta (Facebook) Pixel ID
 */

export const GA_MEASUREMENT_ID = import.meta.env['VITE_GA_MEASUREMENT_ID'] as string | undefined;
export const GSC_VERIFICATION = import.meta.env['VITE_GSC_VERIFICATION'] as string | undefined;
export const META_PIXEL_ID = import.meta.env['VITE_META_PIXEL_ID'] as string | undefined;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; callMethod?: (...a: unknown[]) => void };
  }
}

let initialised = false;

/** Loads Google Analytics and Meta Pixel if their IDs are configured. */
export function initAnalytics() {
  if (typeof window === "undefined" || initialised) return;
  initialised = true;

  if (GA_MEASUREMENT_ID) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = (...args: unknown[]) => {
      window.dataLayer!.push(args);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID);
  }

  if (META_PIXEL_ID) {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);

    const queue: unknown[] = [];
    const fbq = ((...args: unknown[]) => {
      if (window.fbq?.callMethod) window.fbq.callMethod(...args);
      else queue.push(args);
    }) as NonNullable<Window["fbq"]>;
    fbq.queue = queue;
    window.fbq = window.fbq ?? fbq;
    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
  }
}

/** Sends a page view on client-side route changes. */
export function trackPageView(path: string) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", "page_view", { page_path: path });
  window.fbq?.("track", "PageView");
}

/** Sends a custom event (e.g. quote requested, catalogue downloaded). */
export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", name, params ?? {});
  window.fbq?.("trackCustom", name, params ?? {});
}
