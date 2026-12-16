"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import {
  accentFor,
  displayName,
  splitDescription,
  visibleLanguages,
} from "../../utils/projects";
import { setTransitionOrigin } from "../../utils/pageTransition";
import { rememberScroll } from "../../utils/returnNav";
import { useImagePreload } from "../../utils/useImagePreload";
import { useCopy } from "../../utils/copy";
import type { Repository } from "../../types";
import { SectionHead } from "../SectionHead";
import {
  List,
  Row,
  RowGo,
  RowLanguages,
  RowName,
  RowNumber,
  RowTagline,
  Section,
} from "./ArchiveIndex.styles";

export type ArchiveIndexProps = {
  repositories: Repository[];
};

const pad = (n: number) => String(n).padStart(2, "0");

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;

type ArchiveRowProps = {
  repository: Repository;
  index: number;
};

/** Its own component, not inlined in the list below: useImagePreload is a
 * hook, and each row needs its own instance to track its own element. */
const ArchiveRow = ({ repository, index }: ArchiveRowProps) => {
  const ref = useImagePreload<HTMLAnchorElement>(repository.preview);

  return (
    <Row
      ref={ref}
      as={Link}
      href={`/projects/${repository.name}`}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        if (isPlainClick(event)) {
          setTransitionOrigin(event.currentTarget);
          rememberScroll();
        }
      }}
      $accent={accentFor(index)}
    >
      <RowNumber>{pad(index + 1)}</RowNumber>
      <RowName>
        {displayName(repository.name)}
        <RowGo aria-hidden="true">↗</RowGo>
      </RowName>
      <RowLanguages>
        {visibleLanguages(repository).slice(0, 3).join(" · ")}
      </RowLanguages>
      <RowTagline>
        {splitDescription(repository.description).tagline}
      </RowTagline>
    </Row>
  );
};

/** Every other "demo" project, as a typographic index linking to its own page. */
export const ArchiveIndex = ({ repositories }: ArchiveIndexProps) => {
  const { t } = useCopy();
  return (
    <Section id="archive" aria-labelledby="archive-title">
      <SectionHead
        titleId="archive-title"
        title={t("archive.title")}
        caption={[
          t("archive.eyebrow"),
          `(${pad(repositories.length)}) ${t("archive.taggedDemoSuffix")}`,
        ]}
      />
      <List>
        {repositories.map((repository, index) => (
          <li key={repository.id}>
            <ArchiveRow repository={repository} index={index} />
          </li>
        ))}
      </List>
    </Section>
  );
};
