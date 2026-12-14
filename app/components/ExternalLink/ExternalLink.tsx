import type { ComponentPropsWithoutRef } from "react";
import { trackingAttributes, type Tracking } from "../../analytics";

export type ExternalLinkProps = Omit<
  ComponentPropsWithoutRef<"a">,
  "target" | "rel"
> & {
  /** Event sent to Umami when the link is clicked; must be in the tracking plan. */
  track?: Tracking;
};

/**
 * A link that leaves the site: always opens in a new tab without giving the
 * new page a handle on this one, and optionally tracks the click.
 *
 *   <ExternalLink
 *     href={demo}
 *     track={{ event: "project_demo_clicked", props: { project, location: "case" } }}
 *   >
 *
 * Wrap it with styled() rather than styling a plain `a` when it needs its own
 * look — it forwards className like any other prop.
 */
export const ExternalLink = ({ track, ...props }: ExternalLinkProps) => (
  <a
    {...props}
    {...(track && trackingAttributes(track))}
    target="_blank"
    rel="noopener noreferrer"
  />
);
