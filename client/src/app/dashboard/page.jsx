"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Plus } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { OrdersBarChart } from "@/components/dashboard/OrdersBarChart";
import { useCurrentUser } from "@/components/auth/AuthGuard";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { getDashboardStats } from "@/lib/actions/orders.actions";
import { formatBDT, formatDateTime } from "@/lib/utils";

const EMPTY_STATS = {
  kpis: {
    todaysOrders: 0,
    incompleteLeads: 0,
    confirmedOrders: 0,
    aiCreditsLeft: 0,
    aiCreditsTotal: 10,
    plan: "starter",
  },
  dailyOrders: [],
  recentOrders: [],
};

export default function DashboardOverviewPage() {
  const user = useCurrentUser();
  const firstName = user.name.split(" ")[0] || "there";
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getDashboardStats()
      .then((data) => {
        if (mounted) setStats(data);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const { kpis, dailyOrders, recentOrders } = stats;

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

        {/* 4 Live KPI cards */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Today's Orders"
            value={loading ? "—" : kpis.todaysOrders}
            footnote="Submitted today"
          />
          <KpiCard
            label="Incomplete Leads"
            value={loading ? "—" : kpis.incompleteLeads}
            footnote="Captured before checkout"
          />
          <KpiCard
            label="Confirmed Orders"
            value={loading ? "—" : kpis.confirmedOrders}
            footnote="Last 7 days"
          />
          <KpiCard
            label="AI Credits Left"
            value={
              loading ? (
                "—"
              ) : (
                <>
                  {kpis.aiCreditsLeft}
                  <span className="text-base font-medium text-muted"> / {kpis.aiCreditsTotal}</span>
                </>
              )
            }
            delta={`${kpis.plan} plan`}
            footnote="Resets on next billing cycle"
          />
        </section>

        {/* Chart + Recent Orders */}
        <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {dailyOrders.length > 0 ? (
            <OrdersBarChart data={dailyOrders} />
          ) : (
            <Card className="flex items-center justify-center p-10 text-sm text-muted">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
                  Loading 7-day chart...
                </span>
              ) : (
                "No order history yet."
              )}
            </Card>
          )}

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
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted">
                <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
                Loading recent orders...
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-muted">
                No orders yet. Share your live <code className="text-ink">/p/[slug]</code> link to start receiving COD
                orders.
              </div>
            ) : (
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
            )}
          </Card>
        </section>
      </PageContainer>
    </>
  );
}
