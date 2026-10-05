import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { ChatWidget } from "@/components/features/chat/ChatWidget";
import { LandingIntro } from "@/components/features/landing/intro/landing-intro";
import { JournalFooter } from "@/components/features/landing/journal-footer";
import { LandingExperience } from "@/components/features/landing/landing-experience";
import { Nav } from "@/components/features/landing/nav";
import { LandingNotebook } from "@/components/features/landing/notebook/landing-notebook";
import { JournalPage } from "@/components/ui/journal";
import { hasLocale } from "@/i18n/config";

interface HomeProps {
  params: Promise<{ locale: string }>;
}

export default async function Home({ params }: HomeProps) {
  const { locale } = await params;

  if (!hasLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <div className="dark bg-[#05070d]">
      <LandingIntro />
      <Nav showProgress introGate autoHide paperFrom="notebook" />
      <LandingExperience />
      {/* The story ends on kraft paper: the notebook opens over the scene and
          the page closes with the same footer as the journal pages. */}
      <JournalPage className="light relative z-10">
        <LandingNotebook />
        <JournalFooter postcard={false} />
      </JournalPage>
      <ChatWidget />
    </div>
  );
}
