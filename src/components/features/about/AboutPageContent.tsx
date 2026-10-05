"use client";

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";

import { AboutContact } from "./sections/AboutContact";
import { AboutHero } from "./sections/AboutHero";
import { AboutMvv } from "./sections/AboutMvv";
import { AboutStory } from "./sections/AboutStory";
import { AboutTeam } from "./sections/AboutTeam";

export function AboutPageContent() {
  return (
    <JournalSiteShell
      navProps={{ showProgress: true }}
      className="pt-0 md:pt-0"
    >
      <AboutHero />
      <AboutStory />
      <AboutMvv />
      <AboutTeam />
      <AboutContact />
    </JournalSiteShell>
  );
}
