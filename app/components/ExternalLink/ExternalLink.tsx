import type { ComponentPropsWithoutRef } from "react";
import { trackingAttributes, type Tracking } from "../../analytics";

type ExternalLinkTracking = Tracking | { event?: never; props?: never };

export type ExternalLinkProps = Omit<
  ComponentPropsWithoutRef<"a">,
  "target" | "rel"
> &
  ExternalLinkTracking;

export const ExternalLink = ({
  event,
  props,
  ...anchor
}: ExternalLinkProps) => (
  <a
    {...anchor}
    // Safe: the props type already checked event against props.
    {...(event && props && trackingAttributes({ event, props } as Tracking))}
    target="_blank"
    rel="noopener noreferrer"
  />
);
