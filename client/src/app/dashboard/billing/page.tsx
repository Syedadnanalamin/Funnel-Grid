"use client";

import { useState } from "react";
import { Calendar, Check } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressMeter } from "@/components/ui/ProgressMeter";
import { MOCK_USAGE, PLANS } from "@/lib/mockData";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import type { PlanId } from "@/types/user";

export default function BillingPage() {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(MOCK_USAGE.plan);
  const [notice, setNotice] = useState<string | null>(null);
  const currentPlan = PLANS.find((p) => p.id === selectedPlan) ?? PLANS[1];

  function handlePlanSelect(planId: PlanId, planName: string) {
    // TODO: connect to payment / subscription upgrade flow
    setSelectedPlan(planId);
    setNotice(`Plan selection updated to ${planName} (UI placeholder — payment gateway not connected yet).`);
  }

  return (
    <>
      <TopBar crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Billing" }]} />

      <PageContainer>
        <PageHeader
          title="Billing & Usage"
          description="Monitor your active page slots, monthly AI credits, and subscription renewal."
        />

        {notice ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-4 py-2.5 text-[13px] text-ink shadow-micro">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="text-xs font-medium text-muted hover:text-ink">
              Dismiss
            </button>
          </div>
        ) : null}

        {/* Current plan summary + usage meters */}
        <Card className="mt-6">
          <CardHeader
            title={
              <span className="inline-flex items-center gap-2.5">
                {currentPlan.name} Plan
                <Badge tone="emerald">Active</Badge>
              </span>
            }
            description={currentPlan.description}
            action={
              <div className="text-right">
                <p className="text-xl font-semibold text-ink tabular-nums">
                  {formatBDT(currentPlan.priceBdt)}
                  <span className="text-xs font-normal text-muted"> / mo</span>
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted tabular-nums">
                  <Calendar className="size-3" strokeWidth={1.75} />
                  Renews {formatDate(MOCK_USAGE.renewsAt)}
                </p>
              </div>
            }
          />
          <div className="grid gap-6 p-5 sm:grid-cols-2">
            <div className="rounded-md border border-line bg-[#FAF9F7] p-4">
              <ProgressMeter
                label="Active Landing Pages"
                used={MOCK_USAGE.activePagesUsed}
                total={currentPlan.maxActivePages}
                tone="ink"
              />
              <p className="mt-2 text-xs text-muted">
                Pause any existing page to free up a slot immediately.
              </p>
            </div>
            <div className="rounded-md border border-line bg-[#FAF9F7] p-4">
              <ProgressMeter
                label="AI Page Generations"
                used={MOCK_USAGE.aiGenUsed}
                total={currentPlan.aiGenLimit}
                tone="brand"
              />
              <p className="mt-2 text-xs text-muted tabular-nums">
                Cycle resets on {formatDate(MOCK_USAGE.aiCycleResetAt)}.
              </p>
            </div>
          </div>
        </Card>

        {/* 3-column plan upgrade cards */}
        <section className="mt-8">
          <h2 className="text-base font-semibold text-ink">Available Plans</h2>
          <p className="mt-1 text-[13px] text-stone-text">
            Switch plans anytime. Unused AI credits reset at the start of each 30-day cycle.
          </p>

          <div className="mt-4 grid gap-5 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const isCurrent = plan.id === selectedPlan;
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "flex flex-col rounded-lg border bg-surface p-6 shadow-micro transition-[border-color] duration-150",
                    isCurrent ? "border-brand ring-1 ring-brand/15" : "border-line hover:border-zinc-300",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-ink">{plan.name}</h3>
                    {isCurrent ? (
                      <Badge tone="emerald">Current</Badge>
                    ) : plan.highlighted ? (
                      <Badge tone="stone" dot={false}>
                        Recommended
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[13px] text-stone-text">{plan.description}</p>
                  <div className="mt-5 flex items-baseline gap-1 border-b border-line pb-5">
                    <span className="text-2xl font-semibold text-ink tabular-nums">{formatBDT(plan.priceBdt)}</span>
                    <span className="text-xs text-muted">/ month</span>
                  </div>
                  <ul className="mt-5 flex-1 space-y-2 text-[13px] text-ink">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={2} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={isCurrent ? "secondary" : plan.highlighted ? "brand" : "primary"}
                    className="mt-6 w-full"
                    disabled={isCurrent}
                    onClick={() => handlePlanSelect(plan.id, plan.name)}
                  >
                    {isCurrent ? "Current Plan" : `Switch to ${plan.name}`}
                  </Button>
                </div>
              );
            })}
          </div>
        </section>
      </PageContainer>
    </>
  );
}
