"use client";

import styled from "styled-components";

/* The width every page's content lines up to, including the header above it. */
export const Page = styled.div`
  inline-size: 100%;
  min-inline-size: 0;
  max-inline-size: var(--page-max);
  margin-inline: auto;
`;
