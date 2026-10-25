import { EngagementProviders } from "@/components/providers/engagement-providers";

/**
 * Full-screen games (Kiểm Lâm Mê Kông, Sổ Tay Của Ngoại): Passport
 * providers and unlock toasts (at the top, clear of the touch controls),
 * but no chat widget, whose bubble would cover them.
 */
export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <EngagementProviders unlockPlacement="top">{children}</EngagementProviders>
  );
}
