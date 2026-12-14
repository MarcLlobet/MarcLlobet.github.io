import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ExternalLink } from "./ExternalLink";
import { EVENT } from "../../analytics";

describe("ExternalLink", () => {
  it("opens in a new tab without a handle on this page", () => {
    render(<ExternalLink href="https://example.com">Example</ExternalLink>);
    const link = screen.getByRole("link", { name: "Example" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).not.toHaveAttribute("data-umami-event");
  });

  it("renders the tracked event as Umami data attributes", () => {
    render(
      <ExternalLink
        href="https://example.com"
        event={EVENT.PROJECT_LINK_CLICKED}
        props={{ project: "ts-only", link: "code", location: "detail" }}
      >
        Code
      </ExternalLink>,
    );
    const link = screen.getByRole("link", { name: "Code" });
    expect(link).toHaveAttribute("data-umami-event", "project_link_clicked");
    expect(link).toHaveAttribute("data-umami-event-project", "ts-only");
    expect(link).toHaveAttribute("data-umami-event-link", "code");
    expect(link).toHaveAttribute("data-umami-event-location", "detail");
  });

  it("forwards className and other anchor props", () => {
    render(
      <ExternalLink href="https://example.com" className="big" aria-label="Go">
        x
      </ExternalLink>,
    );
    expect(screen.getByRole("link", { name: "Go" })).toHaveClass("big");
  });
});
