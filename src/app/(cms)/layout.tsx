import "@/cms/cms.css";

export default function CMSLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-surface-950">{children}</div>;
}
