"use client";

import { useEffect } from "react";
import { observeSections } from "./observeSections";
import { EVENT, trackOnce } from "../analytics";
import type { SectionId } from "../components/ScrollScene/scene-ids";

/**
 * Tracks which parts of the home page are actually seen: a section or a
 * project counts as viewed once it becomes the current one — the same
 * centre-band rule that drives the URL hash and the nav highlight
 * (observeSections), so "viewed" means what the visitor saw as current.
 * Each is sent once per page session, however often it's scrolled past.
 */
export const useTrackViews = (
  sectionIds: SectionId[],
  projectIds: string[],
) => {
  /* Joined keys, so a new array with the same ids doesn't re-run the effect. */
  const sections = sectionIds.join(",");
  const projects = projectIds.join(",");

  useEffect(() => {
    const ids = (key: string) => key.split(",").filter(Boolean);

    // The key was built from SectionId[] just above, so splitting it gives
    // SectionIds back; the cast only restores what joining erased.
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
