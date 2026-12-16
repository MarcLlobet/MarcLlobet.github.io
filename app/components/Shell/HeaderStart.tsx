"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Locator, type LocatorProject } from "../Locator";
import type { SectionId } from "../ScrollScene/scene-ids";
import { HERO } from "../ScrollScene/scene-ids";
import { Brand } from "./Shell.styles";

export type HeaderStartProps = {
  name: string;
  sections: SectionId[];
  projects: LocatorProject[];
};

/**
 * The header's start: on the home page, where you are on it (the Locator,
 * which opens into an index of the page); everywhere else, the name, which
 * leads home. The name itself is the home page's own heading.
 */
export const HeaderStart = ({ name, sections, projects }: HeaderStartProps) => {
  const pathname = usePathname();
  if (pathname === "/" && projects.length > 0) {
    return <Locator sections={sections} projects={projects} />;
  }
  return (
    <Brand as={Link} href={`/#${HERO}`}>
      {name}
    </Brand>
  );
};
