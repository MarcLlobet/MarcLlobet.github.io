"use client";

import { Fragment } from "react";
import { Mockup } from "../Mockup";
import { useCopy, type CopyKey } from "../../utils/copy";
import { buildPipelineScreen, type PipelineTool } from "./pipelineShapes";
import {
  Caption,
  Cell,
  Figure,
  Frame,
  Matrix,
  Stage,
  VisuallyHidden,
} from "./BuildDiagram.styles";

type Tool = { id: PipelineTool; label: CopyKey; desc: CopyKey };
type StageDef = { label: CopyKey; tools: [Tool, Tool, Tool] };

const tool = (id: PipelineTool, label: CopyKey, desc: CopyKey): Tool => ({
  id,
  label,
  desc,
});

/** How the site is made, in order: each stage with the three tools doing it. */
const STAGES: StageDef[] = [
  {
    label: "metaSection.stage.data",
    tools: [
      tool(
        "graphql",
        "metaSection.tool.graphql.label",
        "metaSection.tool.graphql.desc",
      ),
      tool(
        "repos",
        "metaSection.tool.repos.label",
        "metaSection.tool.repos.desc",
      ),
      tool(
        "rebuild",
        "metaSection.tool.rebuild.label",
        "metaSection.tool.rebuild.desc",
      ),
    ],
  },
  {
    label: "metaSection.stage.checks",
    tools: [
      tool(
        "tsOnly",
        "metaSection.tool.tsOnly.label",
        "metaSection.tool.tsOnly.desc",
      ),
      tool("lint", "metaSection.tool.lint.label", "metaSection.tool.lint.desc"),
      tool(
        "vitest",
        "metaSection.tool.vitest.label",
        "metaSection.tool.vitest.desc",
      ),
    ],
  },
  {
    label: "metaSection.stage.build",
    tools: [
      tool("next", "metaSection.tool.next.label", "metaSection.tool.next.desc"),
      tool(
        "mockups",
        "metaSection.tool.mockups.label",
        "metaSection.tool.mockups.desc",
      ),
      tool(
        "bundle",
        "metaSection.tool.bundle.label",
        "metaSection.tool.bundle.desc",
      ),
    ],
  },
  {
    label: "metaSection.stage.deploy",
    tools: [
      tool(
        "pages",
        "metaSection.tool.pages.label",
        "metaSection.tool.pages.desc",
      ),
      tool(
        "previews",
        "metaSection.tool.previews.label",
        "metaSection.tool.previews.desc",
      ),
      tool(
        "comment",
        "metaSection.tool.comment.label",
        "metaSection.tool.comment.desc",
      ),
    ],
  },
  {
    label: "metaSection.stage.measure",
    tools: [
      tool(
        "lighthouse",
        "metaSection.tool.lighthouse.label",
        "metaSection.tool.lighthouse.desc",
      ),
      tool(
        "umami",
        "metaSection.tool.umami.label",
        "metaSection.tool.umami.desc",
      ),
      tool(
        "vitals",
        "metaSection.tool.vitals.label",
        "metaSection.tool.vitals.desc",
      ),
    ],
  },
];

/** The site's own pipeline as a matrix: stages down, the tools doing each across. */
export const BuildDiagram = () => {
  const { t } = useCopy();

  return (
    <Figure>
      <VisuallyHidden>
        {STAGES.map((stage) => (
          <li key={stage.label}>
            {t(stage.label)}:{" "}
            {stage.tools
              .map((item) => `${t(item.label)} — ${t(item.desc)}`)
              .join(" ")}
          </li>
        ))}
      </VisuallyHidden>
      <Matrix aria-hidden="true">
        {STAGES.map((stage, i) => (
          <Fragment key={stage.label}>
            <Stage $stage={i} $last={i === STAGES.length - 1}>
              {t(stage.label)}
            </Stage>
            {stage.tools.map((item, j) => (
              <Cell key={item.id} $stage={i} $tool={j} title={t(item.desc)}>
                <Frame data-play="always">
                  <Mockup
                    build={(w, h) => buildPipelineScreen(item.id, w, h)}
                  />
                </Frame>
                <Caption>{t(item.label)}</Caption>
              </Cell>
            ))}
          </Fragment>
        ))}
      </Matrix>
    </Figure>
  );
};
