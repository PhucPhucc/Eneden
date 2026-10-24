import { EngagementProviders } from "@/components/providers/engagement-providers";

/**
 * Full-screen games (Kiểm Lâm Mê Kông): Passport providers and unlock
 * toasts, but no chat widget, whose bubble would cover the touch controls.
 */
export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <EngagementProviders>{children}</EngagementProviders>;
}
