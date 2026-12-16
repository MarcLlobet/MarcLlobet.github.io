"use client";

import { useEffect, useRef, useState } from "react";
import { useCopy } from "../../utils/copy";
import { useActiveSection } from "../../utils/useActiveSection";
import {
  ARCHIVE,
  HERO,
  LOCATOR,
  LOCATOR_DIGITS,
  META,
  PROJECTS,
  SITE_FOOTER,
  type SectionId,
} from "../ScrollScene/scene-ids";
import {
  Count,
  Counter,
  Digits,
  Dot,
  Panel,
  Plus,
  Projects,
  Root,
  Toggle,
  Where,
} from "./Locator.styles";

export type LocatorProject = { id: string; name: string; accent: string };

export type LocatorProps = {
  sections: SectionId[];
  projects: LocatorProject[];
};

const PANEL_ID = "locator-index";

const LABEL = {
  [HERO]: "nav.hero",
  [PROJECTS]: "nav.projects",
  [ARCHIVE]: "nav.archive",
  [META]: "nav.meta",
  [SITE_FOOTER]: "nav.contact",
} as const satisfies Record<SectionId, string>;

const pad = (n: number) => String(n).padStart(2, "0");

const current = (yes: boolean) => (yes ? "true" : undefined);

/**
 * Where you are on the home page, and the way to anywhere else on it: the
 * section in view (and which project, while they're on screen), opening
 * into an index of every section and project. Rendered with the page, so it
 * works before (and without) the scene; ScrollScene finds its counter by id
 * to roll it.
 */
export const Locator = ({ sections, projects }: LocatorProps) => {
  const { t } = useCopy();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const active = useActiveSection(sections) as SectionId | null;
  const activeProject = useActiveSection(projects.map(({ id }) => id));
  const inProjects = active === PROJECTS;
  const where = t(LABEL[active ?? sections[0] ?? HERO]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <Root ref={rootRef} aria-label={t("locator.label")}>
      <Toggle
        ref={buttonRef}
        id={LOCATOR}
        type="button"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => setOpen((value) => !value)}
      >
        <Where>{where}</Where>
        <Counter data-on={inProjects ? "" : undefined} aria-hidden="true">
          <Count>
            <Digits id={LOCATOR_DIGITS}>
              {projects.map(({ id }, i) => (
                <span key={id}>{pad(i + 1)}</span>
              ))}
            </Digits>
          </Count>
          <span>/ {pad(projects.length)}</span>
        </Counter>
        <Plus aria-hidden="true" />
      </Toggle>
      <Panel id={PANEL_ID} data-open={open ? "" : undefined}>
        <ol>
          {sections.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={close}
                aria-current={current(active === id && !inProjects)}
              >
                {t(LABEL[id])}
              </a>
              {id === PROJECTS && (
                <Projects>
                  {projects.map(({ id: project, name, accent }, i) => (
                    <li key={project}>
                      <a
                        href={`#${project}`}
                        onClick={close}
                        aria-current={current(
                          inProjects && activeProject === project,
                        )}
                      >
                        <Dot $accent={accent} aria-hidden="true" />
                        <span>{pad(i + 1)}</span>
                        <span>{name}</span>
                      </a>
                    </li>
                  ))}
                </Projects>
              )}
            </li>
          ))}
        </ol>
      </Panel>
    </Root>
  );
};
