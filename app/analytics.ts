import { BASE_PATH } from "./base-path";
import type { SectionId } from "./components/ScrollScene/scene-ids";

/*
 * Tracking plan. Umami is cookieless: never put identifiers or free text in
 * these props. Prefer a prop on an existing event to a new event.
 */
export const EVENT = {
  PROJECT_LINK_CLICKED: "project_link_clicked",
  CONTACT_CLICKED: "contact_clicked",
  SECTION_VIEWED: "section_viewed",
  PROJECT_VIEWED: "project_viewed",
} as const;

export type ProjectPlacement = "case" | "detail";

export type AnalyticsEvents = {
  [EVENT.PROJECT_LINK_CLICKED]: {
    project: string;
    link: "demo" | "code";
    location: ProjectPlacement;
  };
  [EVENT.CONTACT_CLICKED]: { location: "hello" | "footer" };
  [EVENT.SECTION_VIEWED]: { section: SectionId };
  [EVENT.PROJECT_VIEWED]: { project: string };
};

export type AnalyticsEvent = keyof AnalyticsEvents;

export type Tracking = {
  [E in AnalyticsEvent]: { event: E; props: AnalyticsEvents[E] };
}[AnalyticsEvent];

const UMAMI_SRC = "https://cloud.umami.is/script.js";
const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "";

export const ANALYTICS_DOMAIN = "marcllobet.github.io";

/** Production only: off without a website ID and on PR previews. */
export const getAnalyticsConfig = (
  websiteId: string = UMAMI_WEBSITE_ID,
  basePath: string = BASE_PATH,
) =>
  websiteId !== "" && basePath === ""
    ? { enabled: true as const, src: UMAMI_SRC, websiteId }
    : { enabled: false as const };

type DataAttributes = Record<`data-umami-event${string}`, string>;

const toAttributes = (
  event: AnalyticsEvent,
  props: Record<string, string>,
): DataAttributes =>
  Object.entries(props).reduce<DataAttributes>(
    (attributes, [key, value]) => ({
      ...attributes,
      [`data-umami-event-${key}`]: value,
    }),
    { "data-umami-event": event },
  );

/** Umami tracks clicks on elements with these attributes by itself. */
export const trackEvent = <E extends AnalyticsEvent>(
  event: E,
  props: AnalyticsEvents[E],
): DataAttributes => toAttributes(event, props);

export const trackingAttributes = ({ event, props }: Tracking) =>
  toAttributes(event, props);

type Umami = { track: (event: string, data?: Record<string, string>) => void };

declare global {
  interface Window {
    umami?: Umami;
  }
}

// Views can happen before the deferred script loads; <Analytics /> flushes them.
const pending: Tracking[] = [];
const MAX_PENDING = 50;
const sent = new Set<string>();

export const track = (tracking: Tracking) => {
  if (typeof window === "undefined") return;
  if (window.umami) window.umami.track(tracking.event, tracking.props);
  else if (pending.length < MAX_PENDING) pending.push(tracking);
};

export const trackOnce = (tracking: Tracking) => {
  const key = `${tracking.event}:${JSON.stringify(tracking.props)}`;
  if (sent.has(key)) return;
  sent.add(key);
  track(tracking);
};

export const flushPending = () => {
  const umami = typeof window === "undefined" ? undefined : window.umami;
  if (!umami) return;
  for (const { event, props } of pending.splice(0)) umami.track(event, props);
};

/** Test-only. */
export const resetTracking = () => {
  pending.length = 0;
  sent.clear();
};
