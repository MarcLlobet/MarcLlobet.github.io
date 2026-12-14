"use client";

import Script from "next/script";
import {
  ANALYTICS_DOMAIN,
  flushPending,
  getAnalyticsConfig,
} from "../../analytics";

// exclude-hash: useSectionHash rewrites the #hash while scrolling.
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
