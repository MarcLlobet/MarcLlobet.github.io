"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCopy } from "../../utils/copy";
import { useActiveSection } from "../../utils/useActiveSection";
import { setTransitionOrigin } from "../../utils/pageTransition";
import { toggleTheme, useIsLightTheme } from "../../utils/theme";
import { displayName } from "../../utils/projects";
import {
  ARCHIVE,
  HERO,
  LOCATOR_DIGITS,
  META,
  PROJECTS,
  SITE_FOOTER,
  type SectionId,
} from "../ScrollScene/scene-ids";
import { TriangleMark } from "./TriangleMark";
import {
  Count,
  Counter,
  Digits,
  Divider,
  Dot,
  Panel,
  Root,
  State,
  Toggle,
  Where,
} from "./SiteMenu.styles";

export type MenuProject = { id: string; name: string; accent: string };

export type SiteMenuProps = {
  /** The name, shown where nothing else says where you are. */
  name: string;
  sections: SectionId[];
  projects: MenuProject[];
};

const PANEL_ID = "site-menu";
const PROJECT_PATH = /^\/projects\/([^/.]+)(?:\.html)?\/?$/;

const LABEL = {
  [HERO]: "nav.hero",
  [PROJECTS]: "nav.projects",
  [ARCHIVE]: "nav.archive",
  [META]: "nav.meta",
  [SITE_FOOTER]: "nav.contact",
} as const satisfies Record<SectionId, string>;

const pad = (n: number) => String(n).padStart(2, "0");
const current = (yes: boolean) => (yes ? "true" : undefined);

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;

/**
 * The site's one piece of chrome, the same on every page: the impossible
 * triangle in the top corner, with where you are beside it (the section in
 * view and the project counter on the home page, the page's name elsewhere).
 * Pressed, the triangle comes apart and the menu unfolds: every section and
 * project, the design page and the theme.
 *
 * A disclosure: a real button (aria-expanded, aria-controls) and a list of
 * links. Opening moves focus to the first link; Escape closes and hands
 * focus back to the button; leaving it (Tab past the end, a click outside,
 * following a link) closes it too.
 */
export const SiteMenu = ({ name, sections, projects }: SiteMenuProps) => {
  const { t } = useCopy();
  const pathname = usePathname();
  const isLight = useIsLightTheme();
  /* Open on the page it was opened on: a new page finds it closed */
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);
  const rootRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const home = pathname === "/";
  const active = useActiveSection(home ? sections : []) as SectionId | null;
  const activeProject = useActiveSection(
    home ? projects.map(({ id }) => id) : [],
  );
  const inProjects = home && active === PROJECTS;
  const projectIndex = projects.findIndex(({ id }) => id === activeProject);

  const count =
    inProjects && projectIndex >= 0
      ? `${projectIndex + 1} ${t("menu.of")} ${projects.length}`
      : "";

  const projectPage = PROJECT_PATH.exec(pathname)?.[1];
  const where = home
    ? t(LABEL[active ?? sections[0] ?? HERO])
    : projectPage
      ? displayName(projectPage)
      : pathname.startsWith("/design")
        ? t("menu.design")
        : name;

  /* Closes on Escape, on a click outside, and once focus leaves it */
  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onFocus = (event: FocusEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isPlainClick(event)) setTransitionOrigin(event.currentTarget);
    setOpen(false);
  };

  return (
    <Root ref={rootRef} aria-label={t("menu.label")}>
      <Toggle
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        /* Says what it is and where you are; the visible words are in it */
        aria-label={[t("menu.button"), where, count].filter(Boolean).join(", ")}
        onClick={() => setOpen(!open)}
      >
        <TriangleMark />
        <Where>
          {where}
          {home && projects.length > 0 && (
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
          )}
        </Where>
      </Toggle>
      <Panel id={PANEL_ID} ref={panelRef} data-open={open ? "" : undefined}>
        <ol>
          {sections.map((id) => (
            <li key={id}>
              <Link
                href={`/#${id}`}
                onClick={follow}
                aria-current={current(home && active === id && !inProjects)}
              >
                {t(LABEL[id])}
              </Link>
              {id === PROJECTS && projects.length > 0 && (
                <ol>
                  {projects.map((project, i) => (
                    <li key={project.id}>
                      <Link
                        href={`/#${project.id}`}
                        onClick={follow}
                        aria-current={current(
                          (inProjects && activeProject === project.id) ||
                            projectPage === project.id,
                        )}
                      >
                        <Dot $accent={project.accent} aria-hidden="true" />
                        <span>{pad(i + 1)}</span>
                        <span>{project.name}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ol>
        <Divider />
        <ul>
          <li>
            <Link
              href="/design"
              onClick={follow}
              aria-current={current(pathname.startsWith("/design"))}
            >
              {t("menu.design")}
            </Link>
          </li>
          <li>
            <button
              type="button"
              role="switch"
              aria-checked={isLight}
              onClick={toggleTheme}
            >
              {t("menu.lightTheme")}
              <State aria-hidden="true">
                {isLight ? t("menu.on") : t("menu.off")}
              </State>
            </button>
          </li>
        </ul>
      </Panel>
    </Root>
  );
};
