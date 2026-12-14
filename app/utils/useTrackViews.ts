"use client";

import { useEffect } from "react";
import { observeSections } from "./observeSections";
import { EVENT, trackOnce } from "../analytics";
import type { SectionId } from "../components/ScrollScene/scene-ids";

/** Sends each section and project once, when it becomes the current one. */
export const useTrackViews = (
  sectionIds: SectionId[],
  projectIds: string[],
) => {
  const sections = sectionIds.join(",");
  const projects = projectIds.join(",");

  useEffect(() => {
    const ids = (key: string) => key.split(",").filter(Boolean);

    // Safe: the key was joined from SectionId[].
    const stopSections = observeSections(ids(sections) as SectionId[], (id) => {
      if (id)
        trackOnce({ event: EVENT.SECTION_VIEWED, props: { section: id } });
    });
    const stopProjects = observeSections(ids(projects), (id) => {
      if (id)
        trackOnce({ event: EVENT.PROJECT_VIEWED, props: { project: id } });
    });

    return () => {
      stopSections();
      stopProjects();
    };
  }, [sections, projects]);
};
