import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useTrackViews } from "./useTrackViews";
import { resetTracking } from "../analytics";

type FakeEntry = { target: Element; isIntersecting: boolean };

class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  observed: Element[] = [];

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    FakeIntersectionObserver.instances.push(this);
  }
  observe(element: Element) {
    this.observed.push(element);
  }
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  trigger(entries: FakeEntry[]) {
    this.callback(
      entries as IntersectionObserverEntry[],
      this as unknown as IntersectionObserver,
    );
  }
}

const makeSection = (id: string) => {
  const el = document.createElement("div");
  el.id = id;
  document.body.appendChild(el);
  return el;
};

const observerFor = (id: string) =>
  FakeIntersectionObserver.instances.find((observer) =>
    observer.observed.some((el) => el.id === id),
  )!;

describe("useTrackViews", () => {
  const umami = { track: vi.fn() };

  beforeEach(() => {
    FakeIntersectionObserver.instances = [];
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    resetTracking();
    umami.track.mockClear();
    window.umami = umami;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete window.umami;
    document.body.innerHTML = "";
  });

  it("tracks each section once, however often it becomes current", () => {
    const hero = makeSection("hero");
    const meta = makeSection("meta");
    renderHook(() => useTrackViews(["hero", "meta"], []));
    const observer = observerFor("hero");

    observer.trigger([{ target: hero, isIntersecting: true }]);
    observer.trigger([
      { target: hero, isIntersecting: false },
      { target: meta, isIntersecting: true },
    ]);
    observer.trigger([
      { target: meta, isIntersecting: false },
      { target: hero, isIntersecting: true },
    ]);

    expect(umami.track.mock.calls).toEqual([
      ["section_viewed", { section: "hero" }],
      ["section_viewed", { section: "meta" }],
    ]);
  });

  it("tracks projects as project_viewed, separately from sections", () => {
    makeSection("hero");
    const project = makeSection("ts-only");
    renderHook(() => useTrackViews(["hero"], ["ts-only"]));

    observerFor("ts-only").trigger([{ target: project, isIntersecting: true }]);

    expect(umami.track).toHaveBeenCalledWith("project_viewed", {
      project: "ts-only",
    });
    expect(umami.track).toHaveBeenCalledTimes(1);
  });

  it("sends nothing when nothing is current", () => {
    const hero = makeSection("hero");
    renderHook(() => useTrackViews(["hero"], []));

    observerFor("hero").trigger([{ target: hero, isIntersecting: false }]);

    expect(umami.track).not.toHaveBeenCalled();
  });
});
