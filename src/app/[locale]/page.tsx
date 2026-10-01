import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { ChatWidget } from "@/components/features/chat/ChatWidget";
import { Footer } from "@/components/features/landing/footer";
import { LandingExperience } from "@/components/features/landing/landing-experience";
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
    <div className="dark bg-[#05070d]">
      <Nav showProgress />
      <LandingExperience />
      <div className="relative z-10">
        <Footer />
      </div>
      <ChatWidget />
    </div>
  );
}
