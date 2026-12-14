import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  EVENT,
  flushPending,
  getAnalyticsConfig,
  resetTracking,
  track,
  trackEvent,
  trackOnce,
} from "./analytics";

describe("getAnalyticsConfig", () => {
  it("is enabled on production when a website ID is set", () => {
    const config = getAnalyticsConfig("abc-123", "");
    expect(config).toMatchObject({ enabled: true, websiteId: "abc-123" });
  });

  it("is disabled without a website ID (local dev, forks)", () => {
    expect(getAnalyticsConfig("", "")).toEqual({ enabled: false });
  });

  it("is disabled on PR previews", () => {
    expect(getAnalyticsConfig("abc-123", "/PR-42")).toEqual({
      enabled: false,
    });
  });
});

describe("trackEvent", () => {
  it("maps an event and its props to Umami data attributes", () => {
    expect(
      trackEvent(EVENT.PROJECT_LINK_CLICKED, {
        project: "ts-only",
        link: "demo",
        location: "case",
      }),
    ).toEqual({
      "data-umami-event": "project_link_clicked",
      "data-umami-event-project": "ts-only",
      "data-umami-event-link": "demo",
      "data-umami-event-location": "case",
    });
  });
});

describe("track", () => {
  const umami = { track: vi.fn() };

  beforeEach(() => {
    resetTracking();
    umami.track.mockClear();
  });

  afterEach(() => {
    delete window.umami;
  });

  it("sends straight to Umami once it's loaded", () => {
    window.umami = umami;
    track({ event: EVENT.SECTION_VIEWED, props: { section: "hero" } });
    expect(umami.track).toHaveBeenCalledWith("section_viewed", {
      section: "hero",
    });
  });

  it("queues events sent before Umami loads and flushes them in order", () => {
    track({ event: EVENT.SECTION_VIEWED, props: { section: "hero" } });
    track({ event: EVENT.PROJECT_VIEWED, props: { project: "ts-only" } });
    expect(umami.track).not.toHaveBeenCalled();

    window.umami = umami;
    flushPending();
    expect(umami.track.mock.calls).toEqual([
      ["section_viewed", { section: "hero" }],
      ["project_viewed", { project: "ts-only" }],
    ]);

    flushPending();
    expect(umami.track).toHaveBeenCalledTimes(2);
  });

  it("trackOnce sends each event + props combination only once", () => {
    window.umami = umami;
    trackOnce({ event: EVENT.SECTION_VIEWED, props: { section: "hero" } });
    trackOnce({ event: EVENT.SECTION_VIEWED, props: { section: "hero" } });
    trackOnce({ event: EVENT.SECTION_VIEWED, props: { section: "meta" } });
    expect(umami.track).toHaveBeenCalledTimes(2);
  });
});
