import { EngagementProviders } from "@/components/providers/engagement-providers";

/**
 * Event pages (Chuyến xe Eneden): Passport providers without the chat
 * widget, whose bubble would cover the stage buttons on phones and the TV.
 * No unlock toasts either: the one earned by finishing the stage 1 chat
 * would land over the "to the bus stop" button on phones. Unlocks stay
 * queued and show on the next page that has the toasts.
 */
export default function EventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <EngagementProviders unlockFeedback={false}>{children}</EngagementProviders>
  );
}
