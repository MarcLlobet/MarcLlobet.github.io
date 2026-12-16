"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { Mockup } from "../Mockup";
import type { MockupKind } from "../../mockups";
import {
  displayName,
  splitDescription,
  visibleLanguages,
} from "../../utils/projects";
import { setTransitionOrigin } from "../../utils/pageTransition";
import { rememberScroll } from "../../utils/returnNav";
import { useImagePreload } from "../../utils/useImagePreload";
import { useCopy } from "../../utils/copy";
import type { Repository } from "../../types";
import { ExternalLink } from "../ExternalLink";
import { EVENT } from "../../analytics";
import {
  Body,
  Case,
  Detail,
  Dot,
  Frame,
  Head,
  Index,
  Languages,
  Links,
  Meta,
  Name,
  Shot,
  Tagline,
  Text,
} from "./ProjectCase.styles";

export type ProjectCaseProps = {
  repository: Repository;
  index: number;
  total: number;
  accent: string;
  kind: MockupKind;
};

const pad = (n: number) => String(n).padStart(2, "0");

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;

export const ProjectCase = ({
  repository,
  index,
  total,
  accent,
  kind,
}: ProjectCaseProps) => {
  const { t } = useCopy();
  const titleId = `title-${repository.name}`;
  const name = displayName(repository.name);
  const { tagline, detail } = splitDescription(repository.description);
  const demo = repository.homepageUrl;
  const frameRef = useImagePreload<HTMLAnchorElement>(repository.preview);

  const handleFrameClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isPlainClick(event)) {
      setTransitionOrigin(event.currentTarget);
      rememberScroll();
    }
  };

  return (
    <Case
      className="page-section"
      id={repository.name}
      aria-labelledby={titleId}
      data-case={repository.name}
      data-accent={accent}
      $accent={accent}
    >
      <Head>
        <Name id={titleId}>{name}</Name>
        <Meta>
          <Index>
            <Dot aria-hidden="true" />
            {pad(index + 1)} / {pad(total)}
          </Index>
          <Languages>
            {visibleLanguages(repository).map((language) => (
              <span key={language}>{language}</span>
            ))}
          </Languages>
        </Meta>
      </Head>
      <Body>
        <Frame
          ref={frameRef}
          as={Link}
          href={`/projects/${repository.name}`}
          aria-label={`${t("projectCase.viewAriaLabelPrefix")}${name}`}
          data-frame="true"
          data-play="hover"
          data-cursor={t("projectCase.viewCursorLabel")}
          onClick={handleFrameClick}
        >
          <Shot data-shot="true">
            <Mockup kind={kind} />
          </Shot>
        </Frame>
        <Text>
          <Tagline>{tagline}</Tagline>
          {detail && <Detail>{detail}</Detail>}
          <Links>
            {demo && (
              <ExternalLink
                href={demo}
                aria-label={`${t("projectCase.liveDemoAriaLabelPrefix")}${name}`}
                event={EVENT.PROJECT_LINK_CLICKED}
                props={{
                  project: repository.name,
                  link: "demo",
                  location: "case",
                }}
              >
                {t("projectCase.liveDemoLabel")}
              </ExternalLink>
            )}
            <ExternalLink
              href={repository.url}
              aria-label={`${t("projectCase.codeAriaLabelPrefix")}${name}`}
              event={EVENT.PROJECT_LINK_CLICKED}
              props={{
                project: repository.name,
                link: "code",
                location: "case",
              }}
            >
              {t("projectCase.codeLabel")}
            </ExternalLink>
          </Links>
        </Text>
      </Body>
    </Case>
  );
};
