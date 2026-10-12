import { EngagementProviders } from "@/components/providers/engagement-providers";

/**
 * Event pages (Chuyến xe Eneden): Passport providers without the chat
 * widget, whose bubble would cover the stage buttons on phones and the TV.
 */
export default function EventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <EngagementProviders>{children}</EngagementProviders>;
}
