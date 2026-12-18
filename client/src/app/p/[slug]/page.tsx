import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingPageShell } from "@/components/landing/LandingPageShell";
import { getPublicPageBySlug } from "@/lib/actions/pages.actions";
import { MOCK_ALL_PAGES } from "@/lib/mockData";
import { APP_NAME } from "@/lib/config";

// TODO: replace with real slugs from GET /api/v1/public/pages (or drop and rely on runtime rendering)
export async function generateStaticParams() {
  return MOCK_ALL_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublicPageBySlug(slug);
  return {
    title: page ? page.productName : "Page not found",
    description: page?.content.subheadline,
  };
}

export default async function PublicLandingPage({ params }: PageProps<"/p/[slug]">) {
  const { slug } = await params;
  const page = await getPublicPageBySlug(slug);
  if (!page) notFound();

  return (
    <div className="min-h-screen bg-[#ECECE8] sm:py-8">
      <div className="mx-auto max-w-xl overflow-hidden sm:rounded-lg sm:border sm:border-line sm:shadow-card">
        <LandingPageShell page={page} />
      </div>
      <p className="hidden pt-5 text-center text-xs text-muted sm:block">
        Powered by <span className="font-medium text-stone-text">{APP_NAME}</span>
      </p>
    </div>
  );
}
