"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Search } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageStatusBadge } from "@/components/ui/Badge";
import { MOCK_ALL_PAGES } from "@/lib/mockData";
import { formatDate, formatNumber } from "@/lib/utils";

export default function AdminPagesPage() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MOCK_ALL_PAGES;
    return MOCK_ALL_PAGES.filter(
      (p) =>
        p.productName.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q),
    );
  }, [query]);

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
                {filtered.map((page) => (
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
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </PageContainer>
    </>
  );
}
