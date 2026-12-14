import { BASE_PATH } from "./base-path";
import type { SectionId } from "./components/ScrollScene/scene-ids";

/*
 * Tracking plan — the one place that says what this site measures.
 *
 * Umami is the only analytics tool here and therefore the source of truth:
 * page views are counted automatically by its script (including client-side
 * route changes, but not the #hash useSectionHash rewrites while scrolling),
 * and the events below cover what a page view can't tell: which parts of the
 * home page are actually seen, and the few clicks worth knowing about.
 * Umami is cookieless and stores no personal data, so no consent banner is
 * needed — never put identifiers or free text in these props.
 *
 * Names are object_action, past tense. Add an event here first — its name
 * in EVENT and its props in AnalyticsEvents; the types stop anything that
 * isn't in the plan from reaching the markup. Prefer a prop on an existing
 * event to a new event, and a union of known values to a bare string.
 */

export const EVENT = {
  /** A project's "Live demo" or "Code" link, from its case on the home page or its own page. */
  PROJECT_LINK_CLICKED: "project_link_clicked",
  /** A way to get in touch: the footer's big "hello" or its GitHub link. */
  CONTACT_CLICKED: "contact_clicked",
  /** A home-page section reached the middle of the screen — once per page session. */
  SECTION_VIEWED: "section_viewed",
  /** A featured project's case reached the middle of the screen — once per page session. */
  PROJECT_VIEWED: "project_viewed",
} as const;

/** Where a project's links are shown: its case on the home page, or its own page. */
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

/**
 * One event with its props, as a single value — what track() takes, and the
 * `event` + `props` pair ExternalLink accepts. A union over every event, so
 * `props` is checked against the chosen `event` without a generic.
 */
export type Tracking = {
  [E in AnalyticsEvent]: { event: E; props: AnalyticsEvents[E] };
}[AnalyticsEvent];

const UMAMI_SRC = "https://cloud.umami.is/script.js";
const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "";

/** Production hostname; Umami ignores hits from anywhere else (localhost included). */
export const ANALYTICS_DOMAIN = "marcllobet.github.io";

/**
 * Analytics run only on the production build: never without a website ID
 * (local dev, forks) and never on a PR preview, which shares the production
 * hostname under /PR-<n> and would otherwise pollute the numbers.
 */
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
): DataAttributes => {
  const attributes: DataAttributes = { "data-umami-event": event };
  for (const [key, value] of Object.entries(props)) {
    attributes[`data-umami-event-${key}`] = value;
  }
  return attributes;
};

/**
 * Umami's data attributes for a tracked element. Umami's script reads them
 * itself, so tracking needs no click handlers, works before hydration and is
 * a no-op when the script isn't loaded.
 *
 * Links should use ExternalLink's `event` and `props` instead; reach for this
 * only for other clickable elements:
 *
 *   <button {...trackEvent("some_event", { … })}>
 */
export const trackEvent = <E extends AnalyticsEvent>(
  event: E,
  props: AnalyticsEvents[E],
): DataAttributes => toAttributes(event, props);

/** Same as trackEvent, from a single Tracking value. */
export const trackingAttributes = ({ event, props }: Tracking) =>
  toAttributes(event, props);

/*
 * Events sent from code rather than markup — what was seen, not clicked.
 */

type Umami = { track: (event: string, data?: Record<string, string>) => void };

declare global {
  interface Window {
    umami?: Umami;
  }
}

/** Sent before Umami finished loading; flushed by <Analytics /> once it has. */
const pending: Tracking[] = [];
/** Bounded so a page where Umami never loads (previews, blockers) can't grow it forever. */
const MAX_PENDING = 50;
const sent = new Set<string>();

/**
 * Sends an event now, or queues it until Umami has loaded — views of the
 * hero happen on mount, before the deferred script is there. A no-op on the
 * server, and harmless where analytics are off: the queue is just never
 * flushed.
 */
export const track = (tracking: Tracking) => {
  if (typeof window === "undefined") return;
  if (window.umami) window.umami.track(tracking.event, tracking.props);
  else if (pending.length < MAX_PENDING) pending.push(tracking);
};

/** Like track, but each event + props combination only once per page session. */
export const trackOnce = (tracking: Tracking) => {
  const key = `${tracking.event}:${JSON.stringify(tracking.props)}`;
  if (sent.has(key)) return;
  sent.add(key);
  track(tracking);
};

/** Sends whatever track queued before Umami loaded. */
export const flushPending = () => {
  const umami = typeof window === "undefined" ? undefined : window.umami;
  if (!umami) return;
  for (const { event, props } of pending.splice(0)) umami.track(event, props);
};

/** Test-only: forget what was sent or queued. */
export const resetTracking = () => {
  pending.length = 0;
  sent.clear();
};
