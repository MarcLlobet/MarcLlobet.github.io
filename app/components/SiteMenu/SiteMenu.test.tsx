import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { SiteMenu } from "./SiteMenu";
import type { SectionId } from "../ScrollScene/scene-ids";

const navigation = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
}));

class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    FakeIntersectionObserver.instances.push(this);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  trigger(id: string) {
    this.callback(
      [
        { target: document.getElementById(id)!, isIntersecting: true },
      ] as unknown as IntersectionObserverEntry[],
      this as unknown as IntersectionObserver,
    );
  }
}

const SECTIONS: SectionId[] = ["hero", "projects", "meta"];
const PROJECTS = [
  { id: "gryphon", name: "gryphon", accent: "red" },
  { id: "ts-only", name: "ts only", accent: "blue" },
];

const renderMenu = () =>
  render(
    <SiteMenu name="Marc Llobet" sections={SECTIONS} projects={PROJECTS} />,
  );

const openMenu = () =>
  fireEvent.click(screen.getByRole("button", { name: /^Menu/ }));

describe("SiteMenu", () => {
  beforeEach(() => {
    navigation.pathname = "/";
    FakeIntersectionObserver.instances = [];
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    for (const id of ["hero", "projects", "meta", "gryphon", "ts-only"]) {
      const el = document.createElement("div");
      el.id = id;
      document.body.appendChild(el);
    }
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
    document.documentElement.classList.remove("light-theme");
    document.body.innerHTML = "";
  });

  it("is a button that names itself and where you are, and opens a dialog", () => {
    renderMenu();
    const toggle = screen.getByRole("button", { name: "Menu, Top" });
    expect(toggle).toHaveAttribute("aria-haspopup", "dialog");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "site-menu");
  });

  it("opens with focus on the first link, and closing hands focus back", () => {
    renderMenu();
    openMenu();
    const toggle = screen.getByRole("button", { name: /^Menu/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Top" })).toHaveFocus();
    expect(screen.getByRole("link", { name: /ts only/ })).toHaveAttribute(
      "href",
      "/#ts-only",
    );

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("closes on Escape (the dialog's cancel) and when a link is followed", () => {
    renderMenu();
    openMenu();
    const dialog = document.getElementById("site-menu")!;
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("link", { name: "Meta" })).toBeNull();

    openMenu();
    fireEvent.click(screen.getByRole("link", { name: "Meta" }));
    expect(screen.queryByRole("link", { name: "Meta" })).toBeNull();
  });

  it("starts on, and marks, the project in view", async () => {
    renderMenu();
    const [sections, projects] = FakeIntersectionObserver.instances;
    act(() => {
      sections.trigger("projects");
      projects.trigger("ts-only");
    });
    fireEvent.click(
      await screen.findByRole("button", { name: "Menu, Projects, 2 of 2" }),
    );
    const link = screen.getByRole("link", { name: /ts only/ });
    await waitFor(() => expect(link).toHaveAttribute("aria-current", "true"));
    expect(link).toHaveFocus();
  });

  it("says where you are for a moment when that changes, then folds away", () => {
    vi.useFakeTimers();
    renderMenu();
    const toggle = screen.getByRole("button", { name: /^Menu/ });
    expect(toggle).toHaveAttribute("data-peek");
    act(() => vi.advanceTimersByTime(2000));
    expect(toggle).not.toHaveAttribute("data-peek");
    const [sections] = FakeIntersectionObserver.instances;
    act(() => sections.trigger("meta"));
    expect(toggle).toHaveAttribute("data-peek");
    vi.useRealTimers();
  });

  it("names the page it's on away from home", () => {
    navigation.pathname = "/projects/ts-only";
    renderMenu();
    fireEvent.click(screen.getByRole("button", { name: "Menu, ts only" }));
    expect(screen.getByRole("link", { name: /ts only/ })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("switches the theme, and says whether it's on", async () => {
    renderMenu();
    openMenu();
    const theme = screen.getByRole("switch", { name: "Light theme" });
    expect(theme).toHaveAttribute("aria-checked", "false");
    fireEvent.click(theme);
    expect(document.documentElement.classList.contains("light-theme")).toBe(
      true,
    );
    await waitFor(() => expect(theme).toHaveAttribute("aria-checked", "true"));
  });

  it("links to the design page", () => {
    renderMenu();
    openMenu();
    expect(screen.getByRole("link", { name: "Design" })).toHaveAttribute(
      "href",
      "/design",
    );
  });
});
