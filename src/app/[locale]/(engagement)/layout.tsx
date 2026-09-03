import { EngagementProviders } from "@/components/providers/engagement-providers";

export default function EngagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <EngagementProviders>{children}</EngagementProviders>;
}
