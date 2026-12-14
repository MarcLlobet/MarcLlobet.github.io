import Script from "next/script";
import { ANALYTICS_DOMAIN, getAnalyticsConfig } from "../../analytics";

/**
 * Loads Umami once for the whole site. It renders nothing unless analytics
 * are enabled (see getAnalyticsConfig), and loads after hydration so it
 * never competes with the page reveal for the main thread.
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
      strategy="afterInteractive"
    />
  );
};
