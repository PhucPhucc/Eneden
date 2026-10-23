import { EngagementProviders } from "@/components/providers/engagement-providers";

/**
 * Event pages (Chuyến xe Eneden): Passport providers without the chat
 * widget, whose bubble would cover the stage buttons on phones and the TV.
 * No unlock toasts either: the ones earned reading the animal's page in
 * stage 1 would land over the route board of stage 2.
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
