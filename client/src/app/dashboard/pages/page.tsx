"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Pause, Play, Plus, Settings2 } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageStatusBadge } from "@/components/ui/Badge";
import { CopyButton } from "@/components/ui/CopyButton";
import { MOCK_PAGES } from "@/lib/mockData";
import { APP_URL, liveUrl } from "@/lib/config";
import { formatBDT, formatDate, formatNumber } from "@/lib/utils";
import type { LandingPage } from "@/types/landingPage";

export default function MyPagesPage() {
  const [pages, setPages] = useState<LandingPage[]>(MOCK_PAGES);

  function toggleStatus(id: string) {
    setPages((prev) =>
      prev.map((page) => {
        if (page.id !== id) return page;
        const nextStatus = page.status === "active" ? "paused" : "active";
        return { ...page, status: nextStatus };
      }),
    );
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

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pages.map((page) => {
            const fullUrl = `${APP_URL}/p/${page.slug}`;
            const active = page.status === "active";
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
                  {/* Slug copy bar */}
                  <div className="flex items-center justify-between gap-2 rounded-md border border-line bg-recessed pl-2.5 pr-1 py-1">
                    <span className="truncate text-xs text-stone-text tabular-nums">
                      {liveUrl(page.slug)}
                    </span>
                    <CopyButton value={fullUrl} label={`Copy ${page.slug} URL`} />
                  </div>

                  {/* Metrics */}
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

                  {/* Actions */}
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
                      onClick={() => toggleStatus(page.id)}
                      aria-label={active ? "Pause page" : "Activate page"}
                      title={active ? "Pause page" : "Activate page"}
                      className="px-2"
                    >
                      {active ? (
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
      </PageContainer>
    </>
  );
}
