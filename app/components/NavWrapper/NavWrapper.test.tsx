import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { NavWrapper } from "./NavWrapper";

type FakeEntry = { target: Element; isIntersecting: boolean };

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

  trigger(entries: FakeEntry[]) {
    this.callback(
      entries as IntersectionObserverEntry[],
      this as unknown as IntersectionObserver,
    );
  }
}

describe("NavWrapper", () => {
  beforeEach(() => {
    FakeIntersectionObserver.instances = [];
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  });

  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("light-theme");
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("renders the Theme toggle", () => {
    render(<NavWrapper />);
    expect(screen.getByText("Theme")).toBeInTheDocument();
  });

  it("leaves the page's own sections to the Locator", () => {
    render(<NavWrapper />);
    expect(screen.queryByRole("link", { name: "Projects" })).toBeNull();
  });

  it("links to the design page", () => {
    render(<NavWrapper />);
    expect(screen.getByRole("link", { name: "Design ↗" })).toHaveAttribute(
      "href",
      "/design",
    );
  });

  it("toggles theme on click, announces it, and remembers the choice", async () => {
    render(<NavWrapper />);
    const btn = screen.getByRole("button", { name: "Theme" });
    expect(btn).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(btn);

    expect(document.documentElement.classList.contains("light-theme")).toBe(
      true,
    );
    expect(window.localStorage.getItem("theme")).toBe("light");
    // The MutationObserver behind aria-pressed notifies asynchronously.
    await waitFor(() => expect(btn).toHaveAttribute("aria-pressed", "true"));
  });

  it("records the click's position for the next page's reveal", () => {
    render(<NavWrapper />);
    fireEvent.click(screen.getByRole("link", { name: "Design ↗" }));
    const style = document.documentElement.style;
    expect(style.getPropertyValue("--vt-x")).not.toBe("");
    expect(style.getPropertyValue("--vt-y")).not.toBe("");
  });
});
