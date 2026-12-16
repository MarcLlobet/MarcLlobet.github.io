"use client";

import type { ReactNode } from "react";
import styled from "styled-components";
import { mono } from "../../styles";

/*
 * A section's one and only header: the title on the start side, and what
 * used to be a separate ruled row above it (what the section is, and how
 * much is in it) as a small caption on the end side, sitting on the
 * title's baseline. One row instead of two under the sticky site nav.
 */
export const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: last baseline;
  gap: var(--space-xs) var(--space-l);
  padding-block: var(--space-section) var(--space-head-end);
`;

/* Every section title shares one size: each section is a chapter like any other. */
export const Heading = styled.h2`
  margin: 0;
  padding-block: 0;
  font-family: var(--font-sans);
  font-size: var(--text-section);
  line-height: 0.9;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: var(--color-heading);
  overflow-wrap: anywhere;
`;

/* What the section holds, under the title on a phone, beside it otherwise. */
export const Caption = styled.p`
  ${mono}
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.125rem;
  margin: 0;
  color: var(--color-muted);
  text-align: end;

  span:first-child {
    color: var(--color-text);
  }

  @media (max-width: 560px) {
    flex-basis: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-between;
    text-align: start;
  }
`;

export type SectionHeadProps = {
  titleId: string;
  title: ReactNode;
  /** What the section is, then a detail (a count, a scope). */
  caption: [ReactNode, ReactNode];
};

export const SectionHead = ({ titleId, title, caption }: SectionHeadProps) => (
  <Head>
    <Heading id={titleId}>{title}</Heading>
    <Caption>
      <span>{caption[0]}</span>
      <span>{caption[1]}</span>
    </Caption>
  </Head>
);
