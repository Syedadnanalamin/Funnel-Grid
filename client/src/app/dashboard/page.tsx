"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { OrdersBarChart } from "@/components/dashboard/OrdersBarChart";
import { useCurrentUser } from "@/components/auth/AuthGuard";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { MOCK_DAILY_ORDERS, MOCK_DASHBOARD_KPIS, MOCK_ORDERS } from "@/lib/mockData";
import { formatBDT, formatDateTime } from "@/lib/utils";

export default function DashboardOverviewPage() {
  const user = useCurrentUser();
  const firstName = user.name.split(" ")[0] || "there";
  const kpis = MOCK_DASHBOARD_KPIS;
  const recentOrders = MOCK_ORDERS.slice(0, 6);

  return (
    <>
      <TopBar
        crumbs={[{ label: "Dashboard" }, { label: "Overview" }]}
        actions={
          <ButtonLink href="/dashboard/pages/new" variant="brand" size="sm">
            <Plus className="size-3.5" strokeWidth={2} />
            New Landing Page
          </ButtonLink>
        }
      />

      <PageContainer>
        <PageHeader
          title={`Welcome back, ${firstName}`}
          description="Here is how your landing pages and COD orders are performing today."
          actions={
            <ButtonLink href="/dashboard/pages/new" variant="primary" size="md">
              <Plus className="size-4" strokeWidth={1.75} />
              New Landing Page
            </ButtonLink>
          }
        />

        {/* 4 KPI cards */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Today's Orders"
            value={kpis.todaysOrders.value}
            delta={`+${kpis.todaysOrders.delta}%`}
            deltaTone="positive"
            footnote="vs. yesterday"
          />
          <KpiCard
            label="Incomplete Leads"
            value={kpis.incompleteLeads.value}
            delta={`${kpis.incompleteLeads.delta}%`}
            deltaTone="positive"
            footnote="Captured before submit"
          />
          <KpiCard
            label="Confirmed Orders"
            value={kpis.confirmedOrders.value}
            delta={`+${kpis.confirmedOrders.delta}%`}
            deltaTone="positive"
            footnote="Last 7 days"
          />
          <KpiCard
            label="AI Credits Left"
            value={
              <>
                {kpis.aiCreditsLeft.value}
                <span className="text-base font-medium text-muted"> / {kpis.aiCreditsLeft.total}</span>
              </>
            }
            delta="Growth plan"
            footnote="Resets on next billing cycle"
          />
        </section>

        {/* Chart + Recent Orders */}
        <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <OrdersBarChart data={MOCK_DAILY_ORDERS} />

          <Card className="flex flex-col">
            <CardHeader
              title="Recent Orders"
              description="Latest COD submissions across your live pages"
              action={
                <Link
                  href="/dashboard/orders"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:text-brand-hover"
                >
                  View all
                  <ArrowRight className="size-3.5" strokeWidth={1.75} />
                </Link>
              }
            />
            <ul className="divide-y divide-line font-body">
              {recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-[13px] transition-colors hover:bg-[#FCFCFB]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink tabular-nums">{order.id}</span>
                      <span className="truncate text-stone-text">{order.customerName}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted tabular-nums">
                      {order.customerPhone} · {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-medium text-ink tabular-nums">{formatBDT(order.total)}</span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </PageContainer>
    </>
  );
}
