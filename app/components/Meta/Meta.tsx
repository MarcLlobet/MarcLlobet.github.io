"use client";

import { useCopy } from "../../utils/copy";
import { REPO_URL } from "../../constants";
import { ExternalLink } from "../ExternalLink";
import { splitDescription } from "../../utils/projects";
import type { SiteRepository } from "../../types";
import { SectionHead } from "../SectionHead";
import { BuildDiagram } from "./BuildDiagram";
import {
  Detail,
  DescSlot,
  DiagramSlot,
  Layout,
  Lead,
  Links,
  Section,
} from "./Meta.styles";

export type MetaProps = {
  id: string;
  /** This repo's own description and languages, straight from GitHub. */
  repository: SiteRepository | null;
};

/** A closing note, not a second front door: how the site itself is made. */
export const Meta = ({ id, repository }: MetaProps) => {
  const { t } = useCopy();
  const { tagline, detail } = repository
    ? splitDescription(repository.description)
    : { tagline: "", detail: "" };

  return (
    <Section id={id} aria-labelledby="meta-title">
      <SectionHead
        titleId="meta-title"
        title={t("metaSection.title")}
        caption={[t("metaSection.eyebrow"), t("metaSection.detail")]}
      />
      <Layout>
        <DiagramSlot>
          <BuildDiagram />
        </DiagramSlot>
        <DescSlot>
          {tagline && <Lead>{tagline}</Lead>}
          {detail && <Detail>{detail}</Detail>}
          <Links>
            <ExternalLink href={REPO_URL}>
              {t("metaSection.sourceLabel")}
            </ExternalLink>
          </Links>
        </DescSlot>
      </Layout>
    </Section>
  );
};
