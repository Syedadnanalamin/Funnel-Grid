"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ExternalLink, FilePlus2, Loader2, Pause, Play, Plus, Settings2 } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageStatusBadge } from "@/components/ui/Badge";
import { CopyButton } from "@/components/ui/CopyButton";
import { getClientPages, updatePageSettings } from "@/lib/actions/pages.actions";
import { ApiError } from "@/lib/core/apiClient";
import { APP_URL, liveUrl } from "@/lib/config";
import { formatBDT, formatDate, formatNumber } from "@/lib/utils";
import type { LandingPage } from "@/types/landingPage";

export default function MyPagesPage() {
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getClientPages()
      .then((data) => {
        if (mounted) setPages(data);
      })
      .catch((err) => {
        if (mounted) setError(err instanceof ApiError ? err.message : "Failed to load your pages.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function toggleStatus(page: LandingPage) {
    setError(null);
    setTogglingId(page.id);
    const nextStatus = page.status === "active" ? "paused" : "active";
    try {
      const updated = await updatePageSettings(page.id, { status: nextStatus });
      setPages((prev) => prev.map((item) => (item.id === page.id ? updated : item)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update page status.");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <>
      <TopBar
        crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "My Pages" }]}
        actions={
          <ButtonLink href="/dashboard/pages/new" variant="brand" size="sm">
            <Plus className="size-3.5" strokeWidth={2} />
            New Page
          </ButtonLink>
        }
      />

      <PageContainer>
        <PageHeader
          title="My Landing Pages"
          description="Manage your live COD product pages, copy share links, or adjust pricing."
          actions={
            <ButtonLink href="/dashboard/pages/new" variant="primary">
              <Plus className="size-4" strokeWidth={1.75} />
              New Landing Page
            </ButtonLink>
          }
        />

        {error ? (
          <div
            role="alert"
            className="mt-5 flex items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] text-rose-700"
          >
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" strokeWidth={1.75} />
              {error}
            </span>
            <button type="button" onClick={() => setError(null)} className="text-xs font-medium hover:underline">
              Dismiss
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="mt-10 flex items-center justify-center gap-2 text-sm text-muted">
            <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
            Loading your landing pages...
          </div>
        ) : pages.length === 0 ? (
          <Card className="mt-6 flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="flex size-11 items-center justify-center rounded-lg border border-line bg-recessed text-stone-text">
              <FilePlus2 className="size-5" strokeWidth={1.75} />
            </span>
            <h2 className="mt-4 text-base font-semibold text-ink">No landing pages yet</h2>
            <p className="mt-1 max-w-sm text-sm text-stone-text">
              Choose one of the 4 ready-made layouts, generate copy with Gemini AI, and publish your first COD page.
            </p>
            <ButtonLink href="/dashboard/pages/new" variant="brand" className="mt-5">
              <Plus className="size-4" strokeWidth={1.75} />
              Create Your First Page
            </ButtonLink>
          </Card>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pages.map((page) => {
              const fullUrl = `${APP_URL}/p/${page.slug}`;
              const active = page.status === "active";
              const busy = togglingId === page.id;
              return (
                <Card
                  key={page.id}
                  className="flex flex-col overflow-hidden transition-[border-color] duration-150 hover:border-zinc-300"
                >
                  {/* Thumbnail preview strip */}
                  <div className="relative border-b border-line bg-[#FAF9F7] px-4 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <PageStatusBadge status={page.status} />
                      <span className="rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-stone-text uppercase">
                        {page.language}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-1 font-bangla text-[15px] font-semibold text-ink">
                      {page.productName}
                    </p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-ink tabular-nums">
                        {formatBDT(page.offerPrice)}
                      </span>
                      <span className="text-xs text-muted line-through tabular-nums">
                        {formatBDT(page.regularPrice)}
                      </span>
                      <span className="ml-auto text-xs text-muted tabular-nums">
                        Stock: {page.stock}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 rounded-md border border-line bg-recessed py-1 pr-1 pl-2.5">
                      <span className="truncate text-xs text-stone-text tabular-nums">
                        {liveUrl(page.slug)}
                      </span>
                      <CopyButton value={fullUrl} label={`Copy ${page.slug} URL`} />
                    </div>

                    <dl className="mt-4 grid grid-cols-3 divide-x divide-line rounded-md border border-line py-2.5 text-center">
                      <div>
                        <dt className="text-[11px] text-muted">Orders</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-ink tabular-nums">
                          {formatNumber(page.ordersCount)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-muted">Views</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-ink tabular-nums">
                          {formatNumber(page.views)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-muted">Conv.</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-brand tabular-nums">
                          {page.conversionRate.toFixed(1)}%
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-3 text-[11px] text-muted tabular-nums">
                      Updated {formatDate(page.updatedAt)}
                    </p>

                    <div className="mt-4 flex items-center gap-2 border-t border-line pt-3.5">
                      <Link
                        href={`/p/${page.slug}`}
                        target="_blank"
                        className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink shadow-micro transition-colors hover:border-zinc-300 hover:bg-[#FCFCFB]"
                      >
                        View Live
                        <ExternalLink className="size-3.5 text-muted" strokeWidth={1.75} />
                      </Link>
                      <ButtonLink href={`/dashboard/pages/${page.id}/settings`} variant="secondary" size="sm">
                        <Settings2 className="size-3.5 text-stone-text" strokeWidth={1.75} />
                        Settings
                      </ButtonLink>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => toggleStatus(page)}
                        aria-label={active ? "Pause page" : "Activate page"}
                        title={active ? "Pause page" : "Activate page"}
                        className="px-2"
                      >
                        {busy ? (
                          <Loader2 className="size-3.5 animate-spin" strokeWidth={1.75} />
                        ) : active ? (
                          <Pause className="size-3.5" strokeWidth={1.75} />
                        ) : (
                          <Play className="size-3.5 text-brand" strokeWidth={1.75} />
                        )}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </PageContainer>
    </>
  );
}
