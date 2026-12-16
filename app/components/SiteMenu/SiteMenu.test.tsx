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

describe("SiteMenu", () => {
  beforeEach(() => {
    navigation.pathname = "/";
    FakeIntersectionObserver.instances = [];
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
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

  it("is a button that names itself and where you are", () => {
    renderMenu();
    const toggle = screen.getByRole("button", { name: "Menu, Top" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "site-menu");
  });

  it("opens with focus on the first link, and Escape gives focus back", () => {
    renderMenu();
    const toggle = screen.getByRole("button", { name: /Menu/ });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Top" })).toHaveFocus();
    expect(screen.getByRole("link", { name: /ts only/ })).toHaveAttribute(
      "href",
      "/#ts-only",
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("closes once focus leaves it, or a link is followed", () => {
    renderMenu();
    const toggle = screen.getByRole("button", { name: /Menu/ });
    fireEvent.click(toggle);
    const outside = document.createElement("button");
    document.body.append(outside);
    fireEvent.focusIn(outside);
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole("link", { name: "Meta" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("says which project is in view, out loud and in the index", async () => {
    renderMenu();
    const [sections, projects] = FakeIntersectionObserver.instances;
    act(() => {
      sections.trigger("projects");
      projects.trigger("ts-only");
    });
    const toggle = await screen.findByRole("button", {
      name: "Menu, Projects, 2 of 2",
    });
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(screen.getByRole("link", { name: /ts only/ })).toHaveAttribute(
        "aria-current",
        "true",
      ),
    );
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
    fireEvent.click(screen.getByRole("button", { name: /Menu/ }));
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
    fireEvent.click(screen.getByRole("button", { name: /Menu/ }));
    expect(screen.getByRole("link", { name: "Design" })).toHaveAttribute(
      "href",
      "/design",
    );
  });
});
