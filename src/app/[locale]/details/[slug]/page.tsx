import { redirect } from "next/navigation";

interface DetailsSlugPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export default async function DetailsSlugRedirect({
  params,
}: DetailsSlugPageProps) {
  const { locale, slug } = await params;
  redirect(`/${locale}/animal/${slug}`);
}
