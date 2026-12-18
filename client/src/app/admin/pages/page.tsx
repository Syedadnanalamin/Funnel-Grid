"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ExternalLink, Loader2, Search } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageStatusBadge } from "@/components/ui/Badge";
import { getAdminPages } from "@/lib/actions/admin.actions";
import { ApiError } from "@/lib/core/apiClient";
import { formatDate, formatNumber } from "@/lib/utils";
import type { LandingPage } from "@/types/landingPage";

export default function AdminPagesPage() {
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let mounted = true;
    getAdminPages()
      .then((data) => {
        if (mounted) setPages(data);
      })
      .catch((err) => {
        if (mounted) setError(err instanceof ApiError ? err.message : "Failed to load pages.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pages;
    return pages.filter(
      (p) =>
        p.productName.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q),
    );
  }, [pages, query]);

  return (
    <>
      <TopBar crumbs={[{ label: "Admin", href: "/admin" }, { label: "All Pages" }]} />

      <PageContainer>
        <PageHeader
          title="All Tenant Pages"
          description="Search and inspect every COD landing page hosted across client accounts."
          actions={
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" strokeWidth={1.75} />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search slug, product, owner..."
                className="h-9 pl-8 text-[13px]"
              />
            </div>
          }
        />

        {error ? (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] text-rose-700"
          >
            <AlertCircle className="size-4 shrink-0" strokeWidth={1.75} />
            {error}
          </div>
        ) : null}

        <Card className="mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-body text-[13px]">
              <thead className="border-b border-line bg-recessed text-[11px] font-semibold tracking-[0.04em] text-stone-text uppercase">
                <tr>
                  <th className="px-4 py-3">Page / Product</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Live</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-muted">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
                        Loading tenant pages...
                      </span>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-muted">
                      No landing pages found yet.
                    </td>
                  </tr>
                ) : (
                  filtered.map((page) => (
                    <tr key={page.id} className="transition-colors hover:bg-[#FCFCFB]">
                      <td className="px-4 py-3.5 font-bangla font-medium text-ink">{page.productName}</td>
                      <td className="px-4 py-3.5 text-stone-text">{page.ownerName}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-stone-text">/p/{page.slug}</td>
                      <td className="px-4 py-3.5 tabular-nums text-ink">{formatNumber(page.ordersCount)}</td>
                      <td className="px-4 py-3.5">
                        <PageStatusBadge status={page.status} />
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-muted">{formatDate(page.updatedAt)}</td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/p/${page.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:text-brand-hover"
                        >
                          View Live
                          <ExternalLink className="size-3.5" strokeWidth={1.75} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </PageContainer>
    </>
  );
}
