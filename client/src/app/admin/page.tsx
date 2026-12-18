"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { ProgressMeter } from "@/components/ui/ProgressMeter";
import { MOCK_ADMIN_ACTIVITY, MOCK_ADMIN_KPIS, MOCK_REVENUE_BY_PLAN } from "@/lib/mockData";
import { formatBDT, formatDateTime } from "@/lib/utils";

export default function AdminOverviewPage() {
  const kpis = MOCK_ADMIN_KPIS;
  const maxRevenue = Math.max(...MOCK_REVENUE_BY_PLAN.map((r) => r.revenue), 1);

  return (
    <>
      <TopBar crumbs={[{ label: "Admin" }, { label: "Overview" }]} />

      <PageContainer>
        <PageHeader
          title="Platform Overview"
          description="Monitor tenant subscriptions, active landing pages, and estimated monthly revenue."
        />

        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Total Clients"
            value={kpis.totalClients.value}
            delta={`+${kpis.totalClients.delta}%`}
            deltaTone="positive"
            footnote="Active & trial accounts"
          />
          <KpiCard
            label="Active Pages"
            value={kpis.activePages.value}
            delta={`+${kpis.activePages.delta}%`}
            deltaTone="positive"
            footnote="Live COD pages"
          />
          <KpiCard
            label="Expiring Soon"
            value={kpis.expiringSoon.value}
            delta={`+${kpis.expiringSoon.delta} this week`}
            deltaTone="negative"
            footnote="Renewals due within 7 days"
          />
          <KpiCard
            label="Est. Monthly Revenue"
            value={formatBDT(kpis.monthlyRevenue.value)}
            delta={`+${kpis.monthlyRevenue.delta}%`}
            deltaTone="positive"
            footnote="Recurring BDT MRR"
          />
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Revenue by plan */}
          <Card>
            <CardHeader
              title="Revenue by Plan"
              description="Current monthly recurring breakdown across tiers"
              action={
                <Link
                  href="/admin/subscriptions"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:text-brand-hover"
                >
                  Subscriptions
                  <ArrowRight className="size-3.5" strokeWidth={1.75} />
                </Link>
              }
            />
            <div className="space-y-5 p-5">
              {MOCK_REVENUE_BY_PLAN.map((row) => (
                <div key={row.plan} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-ink">
                      {row.plan}{" "}
                      <span className="font-normal text-muted tabular-nums">({row.clients} clients)</span>
                    </span>
                    <span className="font-semibold text-ink tabular-nums">{formatBDT(row.revenue)}</span>
                  </div>
                  <ProgressMeter
                    used={row.revenue}
                    total={maxRevenue}
                    showValue={false}
                    tone={row.plan === "Growth" ? "brand" : "ink"}
                  />
                </div>
              ))}
            </div>
          </Card>

          {/* Recent client activity */}
          <Card>
            <CardHeader
              title="Client Activity"
              description="Latest subscription and quota events"
              action={
                <Link
                  href="/admin/clients"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:text-brand-hover"
                >
                  All clients
                  <ArrowRight className="size-3.5" strokeWidth={1.75} />
                </Link>
              }
            />
            <ul className="divide-y divide-line font-body">
              {MOCK_ADMIN_ACTIVITY.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 px-5 py-3.5 text-[13px]">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{item.text}</p>
                    <p className="mt-0.5 text-xs text-stone-text">{item.meta}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted tabular-nums">{formatDateTime(item.time)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </PageContainer>
    </>
  );
}
