"use client";

import styled from "styled-components";

/* Fixed WebGL layer over the page, where the triangle is drawn */
export const Canvas = styled.canvas`
  position: fixed;
  inset: 0;
  z-index: 35;
  display: block;
  inline-size: 100%;
  block-size: 100%;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.4s;

  &[data-ready] {
    opacity: 1;
  }
`;
