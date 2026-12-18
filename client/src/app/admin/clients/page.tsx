"use client";

import { useMemo, useState } from "react";
import { Ban, CalendarPlus, Search, Sparkles } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ClientStatusBadge } from "@/components/ui/Badge";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { MOCK_CLIENTS } from "@/lib/mockData";
import { formatDate } from "@/lib/utils";
import type { AdminClientRow } from "@/types/user";

export default function AdminClientsPage() {
  const [clients, setClients] = useState<AdminClientRow[]>(MOCK_CLIENTS);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  function renewClient(id: string, name: string) {
    // TODO: PATCH /api/v1/admin/subscriptions/:userId { action: "renew", days: 30 }
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "active", expiresAt: "2027-02-15T00:00:00Z" } : c)),
    );
    setNotice(`Renewed ${name} for +30 days (UI preview).`);
  }

  function addAiCredits(id: string, name: string) {
    // TODO: PATCH /api/v1/admin/subscriptions/:userId { action: "add_credits", amount: 5 }
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, aiLimit: c.aiLimit + 5 } : c)));
    setNotice(`Added +5 AI credits to ${name} (UI preview).`);
  }

  function suspendClient(id: string, name: string) {
    // TODO: PATCH /api/v1/admin/subscriptions/:userId { status: "suspended" }
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: "suspended" } : c)));
    setNotice(`Suspended ${name} (UI preview).`);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.businessName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q),
    );
  }, [clients, query]);

  return (
    <>
      <TopBar crumbs={[{ label: "Admin", href: "/admin" }, { label: "Clients" }]} />

      <PageContainer>
        <PageHeader
          title="Clients"
          description="Manage tenant accounts, plan renewals, and AI credit allocations."
          actions={
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" strokeWidth={1.75} />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search client or business..."
                className="h-9 pl-8 text-[13px]"
              />
            </div>
          }
        />

        {notice ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-4 py-2.5 text-[13px] text-ink shadow-micro">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="text-xs font-medium text-muted hover:text-ink">
              Dismiss
            </button>
          </div>
        ) : null}

        <Card className="mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-body text-[13px]">
              <thead className="border-b border-line bg-recessed text-[11px] font-semibold tracking-[0.04em] text-stone-text uppercase">
                <tr>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Pages Used</th>
                  <th className="px-4 py-3">AI Credits Used</th>
                  <th className="px-4 py-3">Expiry Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((client) => (
                  <tr key={client.id} className="transition-colors hover:bg-[#FCFCFB]">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">{client.name}</p>
                      <p className="mt-0.5 text-xs text-stone-text">
                        {client.businessName} · <span className="text-muted">{client.email}</span>
                      </p>
                    </td>
                    <td className="px-4 py-3.5 capitalize font-medium text-ink">{client.plan}</td>
                    <td className="px-4 py-3.5 tabular-nums text-ink">
                      {client.pagesUsed} <span className="text-muted">/ {client.maxPages}</span>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-ink">
                      {client.aiUsed} <span className="text-muted">/ {client.aiLimit}</span>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-stone-text">{formatDate(client.expiresAt)}</td>
                    <td className="px-4 py-3.5">
                      <ClientStatusBadge status={client.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <DropdownMenu
                        label={`Actions for ${client.name}`}
                        items={[
                          {
                            label: "Renew +30 Days",
                            icon: <CalendarPlus className="size-3.5 text-brand" strokeWidth={1.75} />,
                            onSelect: () => renewClient(client.id, client.name),
                          },
                          {
                            label: "Add AI Credits (+5)",
                            icon: <Sparkles className="size-3.5 text-stone-text" strokeWidth={1.75} />,
                            onSelect: () => addAiCredits(client.id, client.name),
                          },
                          {
                            label: "Suspend",
                            icon: <Ban className="size-3.5" strokeWidth={1.75} />,
                            danger: true,
                            separatorBefore: true,
                            onSelect: () => suspendClient(client.id, client.name),
                          },
                        ]}
                      />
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
