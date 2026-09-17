import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { ChatWidget } from "@/components/features/chat/ChatWidget";
import { CTASection } from "@/components/features/landing/cta-section";
import { Footer } from "@/components/features/landing/footer";
import { Hero } from "@/components/features/landing/hero";
import { LandingStoryOrchestrator } from "@/components/features/landing/landing-story-orchestrator";
import { MuseumSection } from "@/components/features/landing/museum-section";
import { Nav } from "@/components/features/landing/nav";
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
    <div className="dark">
      <style
        dangerouslySetInnerHTML={{
          __html: `
            html::-webkit-scrollbar {
              display: none !important;
            }
            html {
              scrollbar-width: none !important;
              -ms-overflow-style: none !important;
            }
          `,
        }}
      />
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="fog-layer" />
      </div>

      <Nav showProgress />

      <main className="relative z-10 bg-background">
        <Hero />
        <LandingStoryOrchestrator />
        <MuseumSection />
        <CTASection />
      </main>

      <Footer />
      <ChatWidget />
    </div>
  );
}
