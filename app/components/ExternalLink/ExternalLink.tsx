import type { ComponentPropsWithoutRef } from "react";
import { trackingAttributes, type Tracking } from "../../analytics";

/** Either an event from the tracking plan with its props, or neither. */
type ExternalLinkTracking = Tracking | { event?: never; props?: never };

export type ExternalLinkProps = Omit<
  ComponentPropsWithoutRef<"a">,
  "target" | "rel"
> &
  ExternalLinkTracking;

/**
 * A link that leaves the site: always opens in a new tab without giving the
 * new page a handle on this one, and optionally tracks the click.
 *
 *   <ExternalLink
 *     href={githubUrl}
 *     event={CONTACT_CLICKED}
 *     props={{ channel: "github", location: "footer" }}
 *   >
 *
 * `props` is checked against `event`, and one without the other doesn't
 * compile. Wrap it with styled() rather than styling a plain `a` when it
 * needs its own look — it forwards className like any other prop.
 */
export const ExternalLink = ({
  event,
  props,
  ...anchor
}: ExternalLinkProps) => (
  <a
    {...anchor}
    // Destructuring loses the event ↔ props link the union guarantees at
    // the call site, so it's restored here; the props type already checked it.
    {...(event && props && trackingAttributes({ event, props } as Tracking))}
    target="_blank"
    rel="noopener noreferrer"
  />
);
