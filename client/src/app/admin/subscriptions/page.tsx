"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { ClientStatusBadge } from "@/components/ui/Badge";
import { MOCK_CLIENTS, PLANS } from "@/lib/mockData";
import { formatBDT, formatDate } from "@/lib/utils";

export default function AdminSubscriptionsPage() {
  const renewals = MOCK_CLIENTS.filter((c) => c.status === "expiring" || c.status === "expired");

  return (
    <>
      <TopBar crumbs={[{ label: "Admin", href: "/admin" }, { label: "Subscriptions" }]} />

      <PageContainer>
        <PageHeader
          title="Subscriptions & Plan Limits"
          description="Configured tier quotas and accounts requiring renewal attention."
          actions={
            <Link
              href="/admin/clients"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-hover"
            >
              Manage all clients
              <ArrowRight className="size-4" strokeWidth={1.75} />
            </Link>
          }
        />

        {/* Configured plan limits */}
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          {PLANS.map((plan) => (
            <Card key={plan.id} className="p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="text-base font-semibold text-ink">{plan.name}</h2>
                <span className="text-lg font-semibold text-ink tabular-nums">{formatBDT(plan.priceBdt)}/mo</span>
              </div>
              <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-stone-text">Max Active Pages</dt>
                  <dd className="font-medium text-ink tabular-nums">{plan.maxActivePages}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-text">AI Generations / 30d</dt>
                  <dd className="font-medium text-ink tabular-nums">{plan.aiGenLimit}</dd>
                </div>
              </dl>
            </Card>
          ))}
        </section>

        {/* Expiring / expired queue */}
        <Card className="mt-6 overflow-hidden">
          <CardHeader
            title="Renewals Attention Queue"
            description="Accounts expiring within 7 days or already expired"
          />
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-body text-[13px]">
              <thead className="border-b border-line bg-recessed text-[11px] font-semibold tracking-[0.04em] text-stone-text uppercase">
                <tr>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Expiry Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {renewals.map((client) => (
                  <tr key={client.id} className="transition-colors hover:bg-[#FCFCFB]">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">{client.name}</p>
                      <p className="text-xs text-muted">{client.businessName} · {client.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 capitalize font-medium text-ink">{client.plan}</td>
                    <td className="px-4 py-3.5 tabular-nums text-stone-text">{formatDate(client.expiresAt)}</td>
                    <td className="px-4 py-3.5">
                      <ClientStatusBadge status={client.status} />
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
