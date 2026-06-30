import { redirect } from "next/navigation";

interface DetailsPageProps {
  params: Promise<{ locale: string }>;
}

export default async function DetailsPage({ params }: DetailsPageProps) {
  const { locale } = await params;
  redirect(`/${locale}/map`);
}
