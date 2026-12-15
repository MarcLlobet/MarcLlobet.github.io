"use client";

import { useEffect, useRef } from "react";
import styled from "styled-components";
import { RICH_POINTER, useMediaQuery } from "../../utils/useMediaQuery";

const Dot = styled.div`
  position: fixed;
  inset-block-start: 0;
  inset-inline-start: 0;
  transform: translate3d(-100px, -100px, 0);
  will-change: transform;
  /* Above everything else on the page */
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  inline-size: 0.75rem;
  block-size: 0.75rem;
  border-radius: 50%;
  background: var(--color-text);
  mix-blend-mode: difference;
  pointer-events: none;
  transition:
    inline-size 0.4s cubic-bezier(0.2, 0.8, 0.2, 1),
    block-size 0.4s cubic-bezier(0.2, 0.8, 0.2, 1),
    background-color 0.3s;

  &[data-active] {
    inline-size: 7.5rem;
    block-size: 7.5rem;
    background: var(--scene-accent);
    mix-blend-mode: normal;
  }
`;

const Label = styled.span`
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--color-bg);
  opacity: 0;
  transition: opacity 0.2s;

  [data-active] > & {
    opacity: 1;
  }
`;

const Follower = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    if (!dot) return;
    const html = document.documentElement;
    html.setAttribute("data-cursor-follower", "");
    /*
     * Locked to the pointer, not eased towards it: the dot stands in for the
     * system cursor, so any trailing reads as lag. Written straight from the
     * event (pointerrawupdate where the browser has it, which arrives as
     * soon as the mouse moves rather than once per frame).
     */
    const place = (event: PointerEvent) => {
      dot.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    };
    const onMove = (event: PointerEvent) => {
      const over = (event.target as Element | null)?.closest?.("[data-cursor]");
      dot.toggleAttribute("data-active", !!over);
      if (over && labelRef.current) {
        labelRef.current.textContent = over.getAttribute("data-cursor");
      }
    };
    const raw = "onpointerrawupdate" in window;
    const moveEvent = raw ? "pointerrawupdate" : "pointermove";
    window.addEventListener(moveEvent, place as EventListener, {
      passive: true,
    });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener(moveEvent, place as EventListener);
      window.removeEventListener("pointermove", onMove);
      html.removeAttribute("data-cursor-follower");
    };
  }, []);

  return (
    <Dot ref={dotRef} dir="ltr" aria-hidden="true">
      <Label ref={labelRef} />
    </Dot>
  );
};

/** A dot that follows the pointer and turns into a label over [data-cursor]. */
export const CursorFollower = () => {
  const enabled = useMediaQuery(RICH_POINTER);
  return enabled ? <Follower /> : null;
};
