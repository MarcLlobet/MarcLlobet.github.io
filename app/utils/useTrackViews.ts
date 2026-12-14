"use client";

import { useEffect } from "react";
import { observeSections } from "./observeSections";
import { PROJECT_VIEWED, SECTION_VIEWED, trackOnce } from "../analytics";

/**
 * Tracks which parts of the home page are actually seen: a section or a
 * project counts as viewed once it becomes the current one — the same
 * centre-band rule that drives the URL hash and the nav highlight
 * (observeSections), so "viewed" means what the visitor saw as current.
 * Each is sent once per page session, however often it's scrolled past.
 */
export const useTrackViews = (sectionIds: string[], projectIds: string[]) => {
  const sections = sectionIds.join(",");
  const projects = projectIds.join(",");

  useEffect(() => {
    const ids = (key: string) => key.split(",").filter(Boolean);

    const stopSections = observeSections(ids(sections), (id) => {
      if (id) trackOnce({ event: SECTION_VIEWED, props: { section: id } });
    });
    const stopProjects = observeSections(ids(projects), (id) => {
      if (id) trackOnce({ event: PROJECT_VIEWED, props: { project: id } });
    });

    return () => {
      stopSections();
      stopProjects();
    };
  }, [sections, projects]);
};
