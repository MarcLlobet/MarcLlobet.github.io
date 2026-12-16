"use client";

import styled from "styled-components";

/*
 * The impossible triangle as a flat drawing: the three beams of the WebGL
 * model (ScrollScene/triangle.ts) seen from the same isometric angle, their
 * visible faces painted far to near. Drawn here rather than rendered, so the
 * menu button is there at once, with or without WebGL.
 *
 * Each beam is its own group so it can slide along its own axis: closed, the
 * three join into the triangle; open ([aria-expanded="true"] on the button
 * around it), they pull apart and the illusion comes undone.
 */
const BEAMS = [
  {
    top: "17,40.8 0,50.6 87.7,101.2 104.7,91.5",
    front: "0,70.2 87.7,120.8 87.7,101.2 0,50.6",
    side: "104.7,111 104.7,91.5 87.7,101.2 87.7,120.8",
  },
  {
    side: "104.7,111 104.7,9.8 87.7,19.6 87.7,120.8",
    front: "70.7,111 87.7,120.8 87.7,19.6 70.7,9.8",
    top: "87.7,0 70.7,9.8 87.7,19.6 104.7,9.8",
  },
  {
    side: "104.7,29.4 104.7,9.8 17,60.4 17,80",
    top: "87.7,0 0,50.6 17,60.4 104.7,9.8",
    front: "0,70.2 17,80 17,60.4 0,50.6",
  },
] as const;

/* Paint order within a beam, far to near, as the projection worked out */
const ORDER = [
  ["top", "front", "side"],
  ["side", "front", "top"],
  ["side", "top", "front"],
] as const;

/* Each beam's own axis on screen (x: down-right, y: up, z: down-left) */
const APART = ["12.7px, 7.3px", "0px, -14.7px", "-12.7px, 7.3px"];
const HINT = ["3.2px, 1.8px", "0px, -3.7px", "-3.2px, 1.8px"];

const Svg = styled.svg`
  inline-size: 1.75rem;
  block-size: auto;
  overflow: visible;
  flex: none;

  .top {
    fill: var(--color-heading);
  }

  .side {
    fill: var(--color-muted);
  }

  .front {
    fill: var(--color-line-strong);
  }

  g {
    transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  ${APART.map(
    (shift, i) => `
      button:hover > & g:nth-of-type(${i + 1}) {
        transform: translate(${HINT[i]});
      }

      [aria-expanded="true"] > & g:nth-of-type(${i + 1}) {
        transform: translate(${shift});
      }
    `,
  ).join("")}

  @media (prefers-reduced-motion: reduce) {
    g {
      transition: none;
    }
  }
`;

export const TriangleMark = () => (
  <Svg viewBox="0 0 104.7 120.8" aria-hidden="true" focusable="false">
    {BEAMS.map((beam, i) => (
      <g key={i}>
        {ORDER[i].map((face) => (
          <polygon key={face} className={face} points={beam[face]} />
        ))}
      </g>
    ))}
  </Svg>
);
