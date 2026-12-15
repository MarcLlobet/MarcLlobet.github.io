"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { ProjectCase } from "./components/ProjectCase";
import { ArchiveIndex } from "./components/ArchiveIndex";
import { Meta } from "./components/Meta";
import {
  SCENE_SLOT_HERO,
  SCENE_SLOT_END,
  HERO,
  PROJECTS,
  ARCHIVE,
  META,
  SITE_FOOTER,
  type SectionId,
} from "./components/ScrollScene/scene-ids";
import { SiteFooter } from "./components/SiteFooter";
import { Key } from "./components/KeyHint";
import { mockupFor, type MockupKind } from "./mockups";
import {
  accentFor,
  displayName,
  selectProjects,
  splitDescription,
} from "./utils/projects";
import { Locator } from "./components/Locator";
import { getAllLanguages } from "./utils/getAllLanguages";
import { useSectionHash } from "./utils/useSectionHash";
import { useTrackViews } from "./utils/useTrackViews";
import { useOverlapStack } from "./utils/useOverlapStack";
import { useScreenSteps } from "./utils/useScreenSteps";
import { SectionHead } from "./components/SectionHead";
import { useRestoreScroll } from "./utils/useRestoreScroll";
import { GITHUB_URL } from "./constants";
import {
  EmptyProjects,
  Facts,
  HeroBottom,
  HeroMiddle,
  HeroSection,
  KeysDetail,
  KeysTerm,
  Letter,
  Name,
  NameGroup,
  NameLine,
  PitchDetail,
  Projects,
  ShapeSlot,
  Tagline,
} from "./App.styles";
import type { Repository, SiteRepository } from "./types";
import { copy } from "./content/copy";
import { useCopy } from "./utils/copy";

const [ROLE_WORD_1, ROLE_WORD_2] = copy["hero.role"].split(" ");

/*
 * Purely decorative (aria-hidden): the cards already render fully revealed
 * via ProjectCase's own --p/--q defaults until ScrollScene's JS takes over.
 * Loading it as a separate, client-only chunk keeps that weight off the
 * critical path for the hero to become interactive.
 */
const ScrollScene = dynamic(
  () =>
    import("./components/ScrollScene").then((mod) => ({
      default: mod.ScrollScene,
    })),
  { ssr: false },
);

const NO_PINS: string[] = [];

const SECTION_LABEL = {
  [HERO]: "nav.hero",
  [PROJECTS]: "nav.projects",
  [ARCHIVE]: "nav.archive",
  [META]: "nav.meta",
  [SITE_FOOTER]: "nav.contact",
} as const satisfies Record<SectionId, string>;

type Item = { repository: Repository; accent: string; kind: MockupKind };

const lettersOf = (word: string, offset: number = 0) =>
  [...word].map((letter, i) => (
    <Letter key={i} $i={offset + i}>
      {letter}
    </Letter>
  ));

const pad = (n: number) => String(n).padStart(2, "0");

/* A dot never starts a line: it is glued to the word before it */
const list = (items: string[]) => items.join(" · ");

type HeroProps = {
  /** The GitHub bio, in full. */
  bio: string;
  featured: number;
  archived: number;
  languages: string[];
};

const Hero = ({ bio, featured, archived, languages }: HeroProps) => {
  const { t } = useCopy();
  const { tagline, detail } = splitDescription(bio);
  return (
    <HeroSection id={HERO}>
      <HeroMiddle>
        <NameGroup>
          <Name>
            <NameLine>{lettersOf(ROLE_WORD_1, 0)}</NameLine>
            <NameLine>{lettersOf(ROLE_WORD_2, ROLE_WORD_1.length)}</NameLine>
          </Name>
        </NameGroup>
        <ShapeSlot id={SCENE_SLOT_HERO} data-testid="hero-shape" />
      </HeroMiddle>
      <Tagline>{tagline}</Tagline>
      <HeroBottom>
        {detail && <PitchDetail>{detail}</PitchDetail>}
        <Facts>
          <KeysTerm>{t("home.factsKeysLabel")}</KeysTerm>
          <KeysDetail>
            <Key glyph="↑" label={t("keys.arrowUp")} />
            <Key glyph="↓" label={t("keys.arrowDown")} />
            {t("home.factsKeysBrowse")} ·
            <Key glyph="↵" label={t("keys.enter")} />
            {t("home.factsKeysOpen")}
          </KeysDetail>
          <dt>{t("home.factsProjectsLabel")}</dt>
          <dd>
            {list([
              `(${pad(featured)}) ${t("home.factsFeaturedSuffix")}`,
              `(${pad(archived)}) ${t("home.factsArchivedSuffix")}`,
            ])}
          </dd>
          <dt>{t("home.factsBuiltWith")}</dt>
          <dd>{list(languages.slice(0, 5))}</dd>
        </Facts>
      </HeroBottom>
    </HeroSection>
  );
};

type AppProps = {
  repositories: Repository[];
  bio: string;
  /** Pinned repositories become the featured projects. */
  pinned?: string[];
  /** This repo's own description and languages, for the Meta section. */
  site: SiteRepository | null;
};

export const App = ({
  repositories,
  bio,
  pinned = NO_PINS,
  site,
}: AppProps) => {
  const { t } = useCopy();
  const { featured, archive } = useMemo(() => {
    const { featured, archive } = selectProjects(repositories, pinned);
    const toItem = (repository: Repository, index: number): Item => ({
      repository,
      accent: accentFor(index),
      kind: mockupFor(repository),
    });
    return { featured: featured.map(toItem), archive };
  }, [repositories, pinned]);

  const total = featured.length;
  const languages = useMemo(
    () => getAllLanguages(repositories),
    [repositories],
  );

  /* Lands exactly where a project's Back button was clicked from, instead
   * of at the top — a no-op on any other mount. */
  useRestoreScroll();

  const sectionIds: SectionId[] = [
    HERO,
    PROJECTS,
    ...(archive.length > 0 ? ([ARCHIVE] as const) : []),
    META,
    SITE_FOOTER,
  ];
  const projectIds = featured.map(({ repository }) => repository.name);

  /* Every section the nav already links to is shareable mid-scroll too. */
  useSectionHash(sectionIds);

  /* Each of these covers the tail end of the one before it while scrolling. */
  useOverlapStack(sectionIds);

  useTrackViews(sectionIds, projectIds);

  /*
   * One screen at a time from the keyboard (↑/↓, Enter opens a project);
   * the wheel and trackpad scroll freely.
   */
  useScreenSteps(
    archive.length > 0
      ? [HERO, ...projectIds, ARCHIVE, META, SITE_FOOTER]
      : [HERO, ...projectIds, META, SITE_FOOTER],
  );

  return (
    <div data-testid="app-root">
      <a className="skip-to-content" href="#projects">
        {t("home.skipToContent")}
      </a>
      <Hero
        bio={bio}
        featured={total}
        archived={archive.length}
        languages={languages}
      />
      <Projects id={PROJECTS} aria-labelledby="projects-title">
        <SectionHead
          titleId="projects-title"
          title={t("home.title")}
          caption={[
            t("home.eyebrow"),
            `(${pad(total)}) ${t("home.pinnedSuffix")}`,
          ]}
        />
        {featured.map(({ repository, accent, kind }, index) => (
          <ProjectCase
            key={repository.id}
            repository={repository}
            index={index}
            total={total}
            accent={accent}
            kind={kind}
          />
        ))}
        {total === 0 && (
          <EmptyProjects>{t("home.emptyProjects")}</EmptyProjects>
        )}
      </Projects>
      {archive.length > 0 && <ArchiveIndex repositories={archive} />}
      <Meta id={META} repository={site} />
      <SiteFooter
        id={SITE_FOOTER}
        slotId={SCENE_SLOT_END}
        githubUrl={GITHUB_URL}
      />
      <Locator
        sections={sectionIds.map((id) => ({ id, label: t(SECTION_LABEL[id]) }))}
        projects={featured.map(({ repository, accent }) => ({
          id: repository.name,
          name: displayName(repository.name),
          accent,
        }))}
      />
      <ScrollScene />
    </div>
  );
};
