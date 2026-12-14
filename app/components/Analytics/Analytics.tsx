"use client";

import Script from "next/script";
import {
  ANALYTICS_DOMAIN,
  flushPending,
  getAnalyticsConfig,
} from "../../analytics";

/**
 * Loads Umami once for the whole site. It renders nothing unless analytics
 * are enabled (see getAnalyticsConfig), and loads after hydration so it
 * never competes with the page reveal for the main thread; views tracked
 * before then are queued and sent on load.
 *
 * - exclude-hash: useSectionHash rewrites the #hash while scrolling, which
 *   would otherwise count every section as a separate page view.
 * - performance: Core Web Vitals from real visitors.
 * - errors: uncaught exceptions and unhandled rejections.
 */
export const Analytics = () => {
  const config = getAnalyticsConfig();
  if (!config.enabled) return null;

  return (
    <Script
      src={config.src}
      data-website-id={config.websiteId}
      data-domains={ANALYTICS_DOMAIN}
      data-do-not-track="true"
      data-exclude-hash="true"
      data-performance="true"
      data-errors="true"
      strategy="afterInteractive"
      onLoad={flushPending}
    />
  );
};
