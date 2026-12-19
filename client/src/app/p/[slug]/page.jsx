import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LandingPageShell } from "@/components/landing/LandingPageShell";
import { getPublicPageBySlug } from "@/lib/actions/pages.actions";
import { APP_NAME } from "@/lib/config";

export const instant = false;

async function LandingPageContent({ params }) {
  const { slug } = await params;
  const page = await getPublicPageBySlug(slug);
  if (!page) notFound();

  return (
    <div className="min-h-screen bg-[#ECECE8] sm:px-6 sm:py-8">
      <div className="mx-auto max-w-5xl overflow-hidden sm:rounded-xl sm:border sm:border-line sm:shadow-card">
        <LandingPageShell page={page} />
      </div>
      <p className="hidden pt-5 text-center text-xs text-muted sm:block">
        Powered by <span className="font-medium text-stone-text">{APP_NAME}</span>
      </p>
    </div>
  );
}

export default function PublicLandingPage({ params }) {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#ECECE8] text-sm text-muted">Loading page...</div>}>
      <LandingPageContent params={params} />
    </Suspense>
  );
}
