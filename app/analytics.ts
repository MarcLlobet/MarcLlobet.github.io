import { BASE_PATH } from "./base-path";

/*
 * Tracking plan — the one place that says what this site measures.
 *
 * Umami is the only analytics tool here and therefore the source of truth:
 * page views are counted automatically by its script (including client-side
 * route changes), and the events below cover the few clicks worth knowing
 * about. Umami is cookieless and stores no personal data, so no consent
 * banner is needed — never put identifiers or free text in these props.
 *
 * Names are object_action, past tense. Add an event here first; the types
 * stop anything that isn't in the plan from reaching the markup.
 */
export type AnalyticsEvents = {
  /** Live demo link of a project, from its case on the home page or its own page. */
  project_demo_clicked: { project: string; location: "case" | "detail" };
  /** "Code" link to a project's repository. */
  project_code_clicked: { project: string; location: "case" | "detail" };
  /** A way to get in touch: the footer's big "hello" or its GitHub link. */
  contact_clicked: { channel: "github"; location: "hello" | "footer" };
};

export type AnalyticsEvent = keyof AnalyticsEvents;

/**
 * One event with its props, as a single value — e.g. the `track` prop of
 * ExternalLink. A union over every event, so `props` is checked against the
 * chosen `event` without the caller spelling out a generic.
 */
export type Tracking = {
  [E in AnalyticsEvent]: { event: E; props: AnalyticsEvents[E] };
}[AnalyticsEvent];

/** Umami Cloud's script unless a self-hosted instance is configured. */
const UMAMI_SRC =
  process.env.NEXT_PUBLIC_UMAMI_SRC ?? "https://cloud.umami.is/script.js";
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
 * Links should use ExternalLink's `track` prop instead; reach for this only
 * for other clickable elements:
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
