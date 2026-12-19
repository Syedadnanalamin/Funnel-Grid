"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Phone,
  PhoneMissed,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { FraudCheckModal, FraudRiskBadge } from "@/components/dashboard/FraudCheckModal";
import { BlockedNumbersModal } from "@/components/dashboard/BlockedNumbersModal";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import {
  blockCustomer,
  deleteIncompleteOrder,
  getBlockedCustomers,
  getIncompleteOrders,
  unblockCustomer,
  updateOrderStatus,
} from "@/lib/actions/orders.actions";
import { checkPhoneFraud } from "@/lib/actions/courier.actions";
import { ApiError } from "@/lib/core/apiClient";
import { formatBDT, formatDateTime } from "@/lib/utils";

function formatWhatsappHref(phone, productName) {
  const digits = String(phone || "").replace(/[^\d]/g, "");
  const intl = digits.startsWith("880") ? digits : digits.startsWith("01") ? `88${digits}` : digits;
  const text = encodeURIComponent(`Assalamu Alaikum! We noticed you started ordering ${productName}. Can we help confirm your order?`);
  return `https://wa.me/${intl}?text=${text}`;
}

export default function IncompleteOrdersPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);
  const [fraudCache, setFraudCache] = useState({});
  const [fraudModal, setFraudModal] = useState({
    open: false,
    phone: "",
    loading: false,
    error: null,
    result: null,
  });
  const [blockingFraudPhone, setBlockingFraudPhone] = useState(false);
  const [blockedList, setBlockedList] = useState([]);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  const [unblockingValue, setUnblockingValue] = useState(null);

  const blockedPhoneSet = useMemo(
    () => new Set(blockedList.filter((b) => b.type === "phone").map((b) => b.value)),
    [blockedList],
  );

  async function loadLeads() {
    setLoading(true);
    setError(null);
    try {
      const data = await getIncompleteOrders();
      setLeads(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load incomplete orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadLeads();
    getBlockedCustomers()
      .then((list) => setBlockedList(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, []);

  async function handleConvertToOrder(lead, targetStatus = "confirmed") {
    setError(null);
    try {
      await updateOrderStatus(lead.id, targetStatus);
      setLeads((prev) => prev.filter((item) => item.id !== lead.id));
      setNotice(`Converted ${lead.id} (${lead.customerPhone}) to a ${targetStatus} order. Find it in Orders.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to convert lead.");
    }
  }

  async function handleDeleteLead(lead) {
    setError(null);
    try {
      await deleteIncompleteOrder(lead.id);
      setLeads((prev) => prev.filter((item) => item.id !== lead.id));
      setNotice(`Deleted incomplete lead ${lead.id}.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete lead.");
    }
  }

  async function handleBlockLead(lead) {
    setError(null);
    try {
      const res = await blockCustomer({
        type: "phone",
        value: lead.customerPhone,
        reason: `Blocked from incomplete lead ${lead.id}`,
      });
      const cleanPhone = res?.value || lead.customerPhone;
      setBlockedList((prev) => [
        { id: Date.now(), type: "phone", value: cleanPhone, reason: `Blocked from incomplete lead ${lead.id}`, createdAt: new Date().toISOString() },
        ...prev.filter((b) => !(b.type === "phone" && b.value === cleanPhone)),
      ]);
      setFraudCache((prev) =>
        prev[lead.customerPhone]
          ? { ...prev, [lead.customerPhone]: { ...prev[lead.customerPhone], isBlocked: true, riskLevel: "blocked", riskLabel: "Blocked" } }
          : prev,
      );
      setNotice(`Blocked ${cleanPhone}. Future leads and orders from this number will be ignored.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to block number.");
    }
  }

  async function handleUnblockNumber(phone, type = "phone") {
    setError(null);
    setUnblockingValue(phone);
    try {
      const res = await unblockCustomer({ type, value: phone });
      const cleanVal = res?.value || phone;
      setBlockedList((prev) => prev.filter((b) => !(b.type === type && b.value === cleanVal)));
      setFraudCache((prev) => {
        const next = { ...prev };
        delete next[phone];
        delete next[cleanVal];
        return next;
      });
      setNotice(`Unblocked ${cleanVal}. This customer can place orders again.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to unblock number.");
    } finally {
      setUnblockingValue(null);
    }
  }

  async function handleFraudCheck(phone) {
    const cached = fraudCache[phone];
    if (cached) {
      setFraudModal({ open: true, phone, loading: false, error: null, result: cached });
      return;
    }

    setFraudModal({ open: true, phone, loading: true, error: null, result: null });
    try {
      const data = await checkPhoneFraud(phone);
      setFraudCache((prev) => ({ ...prev, [phone]: data }));
      setFraudModal({ open: true, phone, loading: false, error: null, result: data });
    } catch (err) {
      setFraudModal({
        open: true,
        phone,
        loading: false,
        error: err instanceof ApiError ? err.message : "Could not run Steadfast fraud check.",
        result: null,
      });
    }
  }

  async function handleBlockFromModal(phone) {
    setBlockingFraudPhone(true);
    try {
      const res = await blockCustomer({
        type: "phone",
        value: phone,
        reason: "Blocked after Steadfast fraud check",
      });
      const cleanPhone = res?.value || phone;
      setBlockedList((prev) => [
        { id: Date.now(), type: "phone", value: cleanPhone, reason: "Blocked after Steadfast fraud check", createdAt: new Date().toISOString() },
        ...prev.filter((b) => !(b.type === "phone" && b.value === cleanPhone)),
      ]);
      setFraudCache((prev) =>
        prev[phone]
          ? { ...prev, [phone]: { ...prev[phone], isBlocked: true, riskLevel: "blocked", riskLabel: "Blocked" } }
          : prev,
      );
      setFraudModal((prev) => ({
        ...prev,
        result: prev.result
          ? { ...prev.result, isBlocked: true, riskLevel: "blocked", riskLabel: "Blocked" }
          : prev.result,
      }));
      setNotice(`Blocked ${cleanPhone}. Future leads and orders from this number will be ignored.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to block number.");
    } finally {
      setBlockingFraudPhone(false);
    }
  }

  async function handleUnblockFromModal(phone) {
    setBlockingFraudPhone(true);
    try {
      const res = await unblockCustomer({ type: "phone", value: phone });
      const cleanPhone = res?.value || phone;
      setBlockedList((prev) => prev.filter((b) => !(b.type === "phone" && b.value === cleanPhone)));
      const fresh = await checkPhoneFraud(phone);
      setFraudCache((prev) => ({ ...prev, [phone]: fresh }));
      setFraudModal((prev) => ({ ...prev, result: fresh }));
      setNotice(`Unblocked ${cleanPhone}. This customer can place orders again.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to unblock number.");
    } finally {
      setBlockingFraudPhone(false);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (lead) =>
        lead.id.toLowerCase().includes(q) ||
        lead.customerName.toLowerCase().includes(q) ||
        lead.customerPhone.toLowerCase().includes(q) ||
        lead.productName.toLowerCase().includes(q),
    );
  }, [leads, query]);

  return (
    <>
      <TopBar
        crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Incomplete Orders" }]}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setBlockedModalOpen(true)}>
              <Ban className="size-3.5 text-rose-600" strokeWidth={1.75} />
              Blocked{blockedList.length > 0 ? ` (${blockedList.length})` : ""}
            </Button>
            <Button variant="secondary" size="sm" onClick={loadLeads} disabled={loading}>
              <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} strokeWidth={1.75} />
              Refresh
            </Button>
          </div>
        }
      />

      <PageContainer>
        <PageHeader
          title="Incomplete Orders"
          description="Shoppers who entered their phone number on your COD checkout form but left before clicking Purchase."
          actions={
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" strokeWidth={1.75} />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search phone, name, product..."
                className="h-9 pl-8 text-[13px]"
              />
            </div>
          }
        />

        {error ? (
          <div role="alert" className="mt-4 flex items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] text-rose-700">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" strokeWidth={1.75} />
              {error}
            </span>
            <button type="button" onClick={() => setError(null)} className="text-xs font-medium hover:underline">
              Dismiss
            </button>
          </div>
        ) : null}

        {notice ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] text-emerald-900">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="text-xs font-medium hover:underline">
              Dismiss
            </button>
          </div>
        ) : null}

        <Card className="mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-body text-[13px]">
              <thead className="border-b border-line bg-recessed text-[11px] font-semibold tracking-[0.04em] text-stone-text uppercase">
                <tr>
                  <th className="px-4 py-3">Lead</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Est. Total</th>
                  <th className="px-4 py-3">Follow Up</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
                        Loading incomplete leads...
                      </span>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-14 text-center">
                      <PhoneMissed className="mx-auto size-6 text-muted" strokeWidth={1.5} />
                      <p className="mt-2.5 text-sm font-medium text-ink">No incomplete orders</p>
                      <p className="mt-1 text-xs text-muted">
                        When a visitor types their phone number on a landing page without submitting, they appear here automatically.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((lead) => (
                    <tr key={lead.id} className="transition-colors hover:bg-[#FCFCFB]">
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-ink tabular-nums">{lead.id}</span>
                          <Badge tone="stone">Abandoned</Badge>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted tabular-nums">{formatDateTime(lead.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium text-ink">{lead.customerName}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-medium text-stone-text tabular-nums">{lead.customerPhone}</span>
                          {blockedPhoneSet.has(lead.customerPhone) && !fraudCache[lead.customerPhone] ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-medium text-rose-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                              Blocked
                            </span>
                          ) : null}
                          {fraudCache[lead.customerPhone] ? (
                            <FraudRiskBadge
                              result={fraudCache[lead.customerPhone]}
                              onClick={() => handleFraudCheck(lead.customerPhone)}
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleFraudCheck(lead.customerPhone)}
                              title="Check Steadfast delivery ratio & fraud reports"
                              className="inline-flex items-center gap-1 rounded border border-line bg-recessed px-1.5 py-0.5 text-[10px] font-medium text-stone-text transition hover:border-zinc-300 hover:text-ink"
                            >
                              <ShieldAlert className="size-2.5 text-brand" strokeWidth={1.75} />
                              Check
                            </button>
                          )}
                        </div>
                        {lead.customerAddress ? (
                          <p className="mt-0.5 max-w-[220px] truncate text-[11px] text-muted">{lead.customerAddress}</p>
                        ) : (
                          <p className="mt-0.5 text-[11px] italic text-muted">No address typed</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="max-w-[180px] truncate font-bangla text-ink">{lead.productName}</p>
                        <p className="mt-0.5 text-[11px] text-muted tabular-nums">
                          Qty {lead.quantity} · {lead.deliveryZone === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top font-medium text-ink tabular-nums">
                        {formatBDT(lead.total)}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <a
                            href={`tel:${lead.customerPhone}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink shadow-micro hover:border-zinc-300"
                          >
                            <Phone className="size-3.5 text-stone-text" strokeWidth={1.75} />
                            Call
                          </a>
                          <a
                            href={formatWhatsappHref(lead.customerPhone, lead.productName)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                          >
                            <MessageCircle className="size-3.5" strokeWidth={1.75} />
                            WhatsApp
                          </a>
                          <Button variant="brand" size="sm" onClick={() => handleConvertToOrder(lead, "confirmed")}>
                            Convert to Order
                          </Button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <DropdownMenu
                          label={`Actions for ${lead.id}`}
                          items={[
                            {
                              label: "Move to Pending Orders",
                              icon: <CheckCircle2 className="size-3.5 text-brand" strokeWidth={1.75} />,
                              onSelect: () => handleConvertToOrder(lead, "pending"),
                            },
                            {
                              label: "Delete Lead",
                              icon: <Trash2 className="size-3.5 text-stone-text" strokeWidth={1.75} />,
                              onSelect: () => handleDeleteLead(lead),
                            },
                            blockedPhoneSet.has(lead.customerPhone)
                              ? {
                                  label: "Unblock Number",
                                  icon: <ShieldCheck className="size-3.5 text-brand" strokeWidth={1.75} />,
                                  separatorBefore: true,
                                  onSelect: () => handleUnblockNumber(lead.customerPhone),
                                }
                              : {
                                  label: "Block Number",
                                  icon: <Ban className="size-3.5" strokeWidth={1.75} />,
                                  danger: true,
                                  separatorBefore: true,
                                  onSelect: () => handleBlockLead(lead),
                                },
                          ]}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </PageContainer>

      <FraudCheckModal
        open={fraudModal.open}
        phone={fraudModal.phone}
        loading={fraudModal.loading}
        error={fraudModal.error}
        result={fraudModal.result}
        blocking={blockingFraudPhone}
        onClose={() => setFraudModal((prev) => ({ ...prev, open: false }))}
        onBlock={handleBlockFromModal}
        onUnblock={handleUnblockFromModal}
      />

      <BlockedNumbersModal
        open={blockedModalOpen}
        items={blockedList}
        unblockingValue={unblockingValue}
        onClose={() => setBlockedModalOpen(false)}
        onUnblock={handleUnblockNumber}
      />
    </>
  );
}
