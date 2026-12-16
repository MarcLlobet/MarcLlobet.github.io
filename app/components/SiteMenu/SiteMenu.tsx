"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCopy } from "../../utils/copy";
import { useActiveSection } from "../../utils/useActiveSection";
import { setTransitionOrigin } from "../../utils/pageTransition";
import { toggleTheme, useIsLightTheme } from "../../utils/theme";
import { prefersReducedMotion } from "../../utils/useMediaQuery";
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
import { Key, KeyHint } from "../KeyHint";
import {
  Bar,
  Close,
  Count,
  Counter,
  Digits,
  Dot,
  Extras,
  Overlay,
  Project,
  Projects,
  Root,
  Section,
  Sections,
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

const DIALOG_ID = "site-menu";
const PROJECT_PATH = /^\/projects\/([^/.]+)(?:\.html)?\/?$/;
/** How long the closing animation plays before the dialog goes. */
const CLOSE_MS = 280;
/** How long where you are stays out after it changes. */
const PEEK_MS = 1600;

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
 *
 * Pressed, the menu covers the page, on a phone and a desktop alike: a modal
 * <dialog> over a dimmed, blurred backdrop, so the page stays visible
 * behind it. Its own copy of the button sits in the same corner, and there
 * the triangle's beams slide apart; pressing it, Escape, a click on the
 * backdrop or following a link closes it, and they slide back together.
 *
 * The browser's modal dialog does the accessibility work: the page behind
 * is inert (focus can't leave the menu), Escape closes it, and focus goes
 * back to the button that opened it. Focus starts on the current place.
 */
export const SiteMenu = ({ name, sections, projects }: SiteMenuProps) => {
  const { t } = useCopy();
  const pathname = usePathname();
  const isLight = useIsLightTheme();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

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
  const onDesign = pathname.startsWith("/design");
  const where = home
    ? t(LABEL[active ?? sections[0] ?? HERO])
    : projectPage
      ? displayName(projectPage)
      : onDesign
        ? t("menu.design")
        : name;
  const label = (action: string) =>
    [action, where, count].filter(Boolean).join(", ");

  const isCurrentSection = (id: SectionId) =>
    home && active === id && !inProjects;
  const isCurrentProject = (id: string) =>
    (inProjects && activeProject === id) || projectPage === id;

  const show = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    setClosing(false);
    setOpen(true);
  };

  /* Slides the beams back together, then closes (at once with reduced motion) */
  const hide = (now = false) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const finish = () => {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
      setClosing(false);
      setOpen(false);
      /* The browser does this for a modal dialog; said here for every case */
      buttonRef.current?.focus();
    };
    if (now || prefersReducedMotion()) return finish();
    setClosing(true);
    window.setTimeout(finish, CLOSE_MS);
  };

  /* Escape: the browser cancels the dialog; play the close instead */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (event: Event) => {
      event.preventDefault();
      hide();
    };
    dialog.addEventListener("cancel", onCancel);
    return () => dialog.removeEventListener("cancel", onCancel);
  });

  /*
   * Where you are opens out of the button for a moment whenever it changes
   * (and once on arrival), then folds back to the bare triangle. On a touch
   * screen, with no hover, this is how it says where you are.
   */
  const peekKey = `${where}|${count}`;
  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;
    button.setAttribute("data-peek", "");
    const timer = window.setTimeout(
      () => button.removeAttribute("data-peek"),
      PEEK_MS,
    );
    return () => window.clearTimeout(timer);
  }, [peekKey]);

  /* Focus starts on where you are, or on the first link */
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const target =
      dialog?.querySelector<HTMLElement>('a[aria-current="true"]') ??
      dialog?.querySelector<HTMLElement>("ol a");
    target?.focus();
  }, [open]);

  /* A new page finds it closed */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }
  }, [pathname]);

  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isPlainClick(event)) setTransitionOrigin(event.currentTarget);
    /* At once: the page has to scroll again for an in-page link to land */
    const dialog = dialogRef.current;
    if (typeof dialog?.close === "function") dialog.close();
    else dialog?.removeAttribute("open");
    setOpen(false);
  };

  /* A click on the backdrop itself (not on the menu) closes it */
  const onDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) hide();
  };

  return (
    <Root aria-label={t("menu.label")}>
      <Toggle
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={DIALOG_ID}
        aria-label={label(t("menu.button"))}
        onClick={show}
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

      <Overlay
        ref={dialogRef}
        id={DIALOG_ID}
        aria-label={t("menu.title")}
        data-closing={closing ? "" : undefined}
        onClose={() => setOpen(false)}
        onClick={onDialogClick}
      >
        {open && (
          <>
            <Bar>
              <Toggle
                type="button"
                aria-label={label(t("menu.close"))}
                onClick={() => hide()}
              >
                <TriangleMark apart />
                <Where>{where}</Where>
              </Toggle>
              <Close
                type="button"
                aria-label={t("menu.close")}
                onClick={() => hide()}
              >
                {t("menu.closeHint")}
                <KeyHint>
                  <Key glyph="esc" label={t("keys.escape")} />
                </KeyHint>
              </Close>
            </Bar>
            <Sections>
              {sections.map((id) => (
                <li key={id}>
                  <Section
                    as={Link}
                    href={`/#${id}`}
                    onClick={follow}
                    aria-current={current(isCurrentSection(id))}
                  >
                    {t(LABEL[id])}
                  </Section>
                  {id === PROJECTS && projects.length > 0 && (
                    <Projects>
                      {projects.map((project, i) => (
                        <li key={project.id}>
                          <Project
                            as={Link}
                            href={`/#${project.id}`}
                            onClick={follow}
                            aria-current={current(isCurrentProject(project.id))}
                          >
                            <Dot $accent={project.accent} aria-hidden="true" />
                            <span>{pad(i + 1)}</span>
                            <span>{project.name}</span>
                          </Project>
                        </li>
                      ))}
                    </Projects>
                  )}
                </li>
              ))}
            </Sections>
            <Extras>
              <li>
                <Link
                  href="/design"
                  onClick={follow}
                  aria-current={current(onDesign)}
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
            </Extras>
          </>
        )}
      </Overlay>
    </Root>
  );
};
