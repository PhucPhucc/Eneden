import { ChatWidget } from "@/components/features/chat/ChatWidget";
import { EngagementProviders } from "@/components/providers/engagement-providers";

export default function EngagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <EngagementProviders>
      {children}
      <ChatWidget />
    </EngagementProviders>
  );
}
