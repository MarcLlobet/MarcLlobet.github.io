"use client";

import styled, { css } from "styled-components";
import { mono } from "../../styles";
import { copy } from "../../content/copy";
import { useCopy } from "../../utils/copy";
import { ExternalLink } from "../ExternalLink";
import { EVENT } from "../../analytics";

/*
 * The last screen: "Say hello" is its title, so it has no header row of
 * its own. The space around it pushes the small print to the bottom. The
 * position/z-index/background/overlap that let this cover Meta's tail end
 * are applied in JS, by useOverlapStack.
 */
const Footer = styled.footer`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-xl);
  min-block-size: calc(100svh - var(--nav-block-size));
  /* The end clears the locator in the corner below */
  padding-block: var(--space-section) calc(4rem + 2svh);
  scroll-margin-block-start: var(--nav-block-size);
`;

const Top = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 2rem;
`;

/* Baked into Hello's per-letter transition delays below, so it has to stay
 * the static core string — not the (possibly still-loading) hook value. */
const HELLO = copy["footer.hello"];

const Hello = styled(ExternalLink)`
  display: block;
  font-size: clamp(3rem, min(9vw, 16svh), 8rem);
  line-height: 0.9;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: var(--color-heading);

  span {
    display: inline-block;
    transition:
      transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1),
      color 0.3s;
  }

  ${[...HELLO].map(
    (_, i) => css`
      span:nth-child(${i + 1}) {
        transition-delay: ${i * 30}ms;
      }
    `,
  )}

  &::after {
    content: none;
  }

  &:hover {
    color: var(--color-heading);
  }

  &:hover span {
    transform: translateY(-10%);
    color: var(--scene-accent);
  }
`;

/* The impossible triangle lands here at the end of the page */
const Slot = styled.div`
  inline-size: clamp(150px, 26vw, 360px);
  aspect-ratio: 1.1 / 1;
  flex: none;
`;

const Bottom = styled.div`
  ${mono}
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 1.75rem;
  color: var(--color-muted);
`;

const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.75rem;

  a {
    display: inline-flex;
    align-items: center;
    min-block-size: var(--tap-target);
  }
`;

export type SiteFooterProps = {
  id: string;
  slotId: string;
  githubUrl: string;
};

export const SiteFooter = ({ id, slotId, githubUrl }: SiteFooterProps) => {
  const { t } = useCopy();
  return (
    <Footer id={id}>
      <Top>
        <div>
          <Hello
            href={githubUrl}
            event={EVENT.CONTACT_CLICKED}
            props={{ location: "hello" }}
          >
            {[...HELLO].map((letter, i) => (
              <span key={i}>{letter === " " ? " " : letter}</span>
            ))}
          </Hello>
        </div>
        <Slot id={slotId} aria-hidden="true" />
      </Top>
      <Bottom>
        <span>{t("footer.dataFrom")}</span>
        <Links>
          <ExternalLink
            href={githubUrl}
            event={EVENT.CONTACT_CLICKED}
            props={{ location: "footer" }}
          >
            {t("footer.githubLabel")}
          </ExternalLink>
          <a href="#hero">{t("footer.backToTop")}</a>
        </Links>
      </Bottom>
    </Footer>
  );
};
