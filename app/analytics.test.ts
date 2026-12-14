import { describe, expect, it } from "vitest";
import { getAnalyticsConfig, trackEvent } from "./analytics";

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
      trackEvent("project_demo_clicked", {
        project: "ts-only",
        location: "case",
      }),
    ).toEqual({
      "data-umami-event": "project_demo_clicked",
      "data-umami-event-project": "ts-only",
      "data-umami-event-location": "case",
    });
  });
});
