import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { Locator } from "./Locator";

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

const SECTIONS = [
  { id: "hero", label: "Hero" },
  { id: "projects", label: "Projects" },
  { id: "meta", label: "Meta" },
];
const PROJECTS = [
  { id: "gryphon", name: "gryphon", accent: "red" },
  { id: "ts-only", name: "ts only", accent: "blue" },
];

describe("Locator", () => {
  beforeEach(() => {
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
    document.body.innerHTML = "";
  });

  it("opens into an index of every section and project, and closes on Escape", () => {
    render(<Locator sections={SECTIONS} projects={PROJECTS} />);
    const toggle = screen.getByRole("button", { name: /Hero/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Meta" })).toBeNull();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Meta" })).toHaveAttribute(
      "href",
      "#meta",
    );
    expect(screen.getByRole("link", { name: /ts only/ })).toHaveAttribute(
      "href",
      "#ts-only",
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("names the section in view, and marks the project in view", async () => {
    render(<Locator sections={SECTIONS} projects={PROJECTS} />);
    const [sections, projects] = FakeIntersectionObserver.instances;
    act(() => {
      sections.trigger("projects");
      projects.trigger("ts-only");
    });

    const toggle = await screen.findByRole("button", { name: /Projects/ });
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(screen.getByRole("link", { name: /ts only/ })).toHaveAttribute(
        "aria-current",
        "true",
      ),
    );
  });

  it("closes once a link is followed", () => {
    render(<Locator sections={SECTIONS} projects={PROJECTS} />);
    const toggle = screen.getByRole("button");
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole("link", { name: "Meta" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
