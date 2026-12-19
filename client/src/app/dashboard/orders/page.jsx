"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { FraudCheckModal, FraudRiskBadge } from "@/components/dashboard/FraudCheckModal";
import { BlockedNumbersModal } from "@/components/dashboard/BlockedNumbersModal";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { CopyButton } from "@/components/ui/CopyButton";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import {
  blockCustomer,
  getBlockedCustomers,
  getClientOrders,
  unblockCustomer,
  updateOrderStatus,
} from "@/lib/actions/orders.actions";
import {
  checkPhoneFraud,
  getAllCourierConfigs,
  sendOrderToCourier,
  syncAllCourierStatuses,
  syncOrderCourierStatus,
} from "@/lib/actions/courier.actions";
import { ApiError } from "@/lib/core/apiClient";
import { formatBDT, formatDateTime } from "@/lib/utils";

function getCourierTrackingUrl(order) {
  if (!order.trackingCode && !order.consignmentId) return null;
  if (order.courierProvider === "pathao") {
    return `https://merchant.pathao.com/tracking?consignment_id=${encodeURIComponent(order.consignmentId || order.trackingCode)}`;
  }
  if (order.courierProvider === "redx") {
    return `https://redx.com.bd/track-global-parcel/?trackingId=${encodeURIComponent(order.trackingCode || order.consignmentId)}`;
  }
  return "https://steadfast.com.bd/tracking";
}

function exportOrdersToCsv(orders) {
  const headers = [
    "Order ID",
    "Date",
    "Customer",
    "Phone",
    "Address",
    "Product",
    "Qty",
    "Zone",
    "Total (BDT)",
    "Status",
    "Courier",
    "Parcel ID (Consignment)",
    "Tracking Code",
    "Courier Status",
  ];
  const escape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const rows = orders.map((o) =>
    [
      o.id,
      o.createdAt,
      o.customerName,
      o.customerPhone,
      o.customerAddress,
      o.productName,
      o.quantity,
      o.deliveryZone,
      o.total,
      o.status,
      o.courierProvider ?? "",
      o.consignmentId ?? "",
      o.trackingCode ?? "",
      o.courierStatus ?? "",
    ]
      .map(escape)
      .join(","),
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [defaultCourier, setDefaultCourier] = useState("steadfast");
  const [loading, setLoading] = useState(true);
  const [syncingAll, setSyncingAll] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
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

  async function loadOrders() {
    setLoading(true);
    setError(null);
    try {
      const data = await getClientOrders();
      setOrders(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOrders();
    getAllCourierConfigs()
      .then((cfg) => {
        if (cfg?.defaultCourier) setDefaultCourier(cfg.defaultCourier);
      })
      .catch(() => {});
    getBlockedCustomers()
      .then((list) => setBlockedList(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, []);

  async function handleStatusUpdate(id, status) {
    setError(null);
    try {
      const updated = await updateOrderStatus(id, status);
      setOrders((prev) => prev.map((order) => (order.id === id ? updated : order)));
      setNotice(`Order ${id} marked as ${status}.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update order status.");
    }
  }

  const courierLabels = { steadfast: "Steadfast", pathao: "Pathao", redx: "RedX" };

  async function handleSendToCourier(order, provider = defaultCourier) {
    setError(null);
    setBusyOrderId(order.id);
    try {
      const updated = await sendOrderToCourier(order.id, provider);
      setOrders((prev) => prev.map((item) => (item.id === order.id ? updated : item)));
      setNotice(
        `Booked ${order.id} with ${courierLabels[provider] || provider} — Parcel ID: ${updated.consignmentId} · Tracking: ${updated.trackingCode}`,
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : `Could not send order to ${courierLabels[provider] || provider}.`);
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleSyncSingle(order) {
    setError(null);
    setBusyOrderId(order.id);
    try {
      const updated = await syncOrderCourierStatus(order.id);
      setOrders((prev) => prev.map((item) => (item.id === order.id ? updated : item)));
      setNotice(
        `Synced ${order.id}: courier status is "${updated.courierStatus}" → order is now ${updated.status}.`,
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sync courier status.");
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleSyncAll() {
    setError(null);
    setSyncingAll(true);
    try {
      const res = await syncAllCourierStatuses();
      setNotice(`Synced ${res.synced} of ${res.totalChecked} shipped parcels (${res.updated} status updates).`);
      await loadOrders();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to sync courier statuses.");
    } finally {
      setSyncingAll(false);
    }
  }

  async function handleBlockNumber(order) {
    setError(null);
    try {
      const res = await blockCustomer({
        type: "phone",
        value: order.customerPhone,
        reason: `Blocked from order ${order.id}`,
      });
      const cleanPhone = res?.value || order.customerPhone;
      setBlockedList((prev) => [
        { id: Date.now(), type: "phone", value: cleanPhone, reason: `Blocked from order ${order.id}`, createdAt: new Date().toISOString() },
        ...prev.filter((b) => !(b.type === "phone" && b.value === cleanPhone)),
      ]);
      setFraudCache((prev) =>
        prev[order.customerPhone]
          ? { ...prev, [order.customerPhone]: { ...prev[order.customerPhone], isBlocked: true, riskLevel: "blocked", riskLabel: "Blocked" } }
          : prev,
      );
      setNotice(`Blocked ${cleanPhone}. Future orders from this number will be rejected.`);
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
      // Clear cached fraud entry so next check reflects fresh non-blocked status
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
      setNotice(`Blocked ${cleanPhone}. Future orders from this number will be rejected.`);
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

  const counts = useMemo(() => {
    const map = {
      all: orders.length,
      pending: 0,
      confirmed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      returned: 0,
    };
    for (const o of orders) {
      if (map[o.status] !== undefined) map[o.status] += 1;
    }
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        order.productName.toLowerCase().includes(q) ||
        (order.trackingCode && order.trackingCode.toLowerCase().includes(q)) ||
        (order.consignmentId && order.consignmentId.toLowerCase().includes(q))
      );
    });
  }, [orders, statusFilter, query]);

  return (
    <>
      <TopBar
        crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Orders" }]}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setBlockedModalOpen(true)}>
              <Ban className="size-3.5 text-rose-600" strokeWidth={1.75} />
              Blocked{blockedList.length > 0 ? ` (${blockedList.length})` : ""}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleSyncAll} disabled={syncingAll || counts.shipped === 0}>
              <RefreshCw className={`size-3.5 text-brand ${syncingAll ? "animate-spin" : ""}`} strokeWidth={1.75} />
              {syncingAll ? "Syncing..." : "Sync Courier"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={filtered.length === 0}
              onClick={() => exportOrdersToCsv(filtered)}
            >
              <Download className="size-3.5 text-stone-text" strokeWidth={1.75} />
              Export CSV
            </Button>
          </div>
        }
      />

      <PageContainer>
        <PageHeader
          title="Orders"
          description="Confirm incoming COD orders, dispatch to Steadfast, and track delivered or cancelled parcels."
        />

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] text-rose-700"
          >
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

        {/* Filter bar + search */}
        <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="overflow-x-auto pb-1 xl:pb-0">
            <SegmentedControl
              size="sm"
              value={statusFilter}
              onChange={setStatusFilter}
              ariaLabel="Filter orders by status"
              options={[
                { value: "all", label: "All", count: counts.all },
                { value: "pending", label: "Pending", count: counts.pending },
                { value: "confirmed", label: "Confirmed", count: counts.confirmed },
                { value: "shipped", label: "Shipped", count: counts.shipped },
                { value: "delivered", label: "Delivered", count: counts.delivered },
                { value: "cancelled", label: "Cancelled", count: counts.cancelled },
                { value: "returned", label: "Returned", count: counts.returned },
              ]}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" strokeWidth={1.75} />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID, phone, tracking..."
                className="h-9 pl-8 text-[13px]"
              />
            </div>
          </div>
        </div>

        {/* Orders table */}
        <Card className="mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-body text-[13px]">
              <thead className="sticky top-0 z-10 border-b border-line bg-recessed text-[11px] font-semibold tracking-[0.04em] text-stone-text uppercase">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Courier Tracking</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-muted">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
                        Loading orders...
                      </span>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-muted">
                      {orders.length === 0
                        ? "No orders yet. Place a test order on one of your live /p/[slug] landing pages."
                        : "No orders match the current filter."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((order) => {
                    const busy = busyOrderId === order.id;
                    return (
                      <tr key={order.id} className="transition-colors hover:bg-[#FCFCFB]">
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-medium text-ink tabular-nums">{order.id}</p>
                          <p className="mt-0.5 text-[11px] text-muted tabular-nums">{formatDateTime(order.createdAt)}</p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-medium text-ink">{order.customerName}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span className="text-xs text-stone-text tabular-nums">{order.customerPhone}</span>
                            {blockedPhoneSet.has(order.customerPhone) && !fraudCache[order.customerPhone] ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-medium text-rose-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                                Blocked
                              </span>
                            ) : null}
                            {fraudCache[order.customerPhone] ? (
                              <FraudRiskBadge
                                result={fraudCache[order.customerPhone]}
                                onClick={() => handleFraudCheck(order.customerPhone)}
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleFraudCheck(order.customerPhone)}
                                title="Check Steadfast delivery ratio & fraud reports"
                                className="inline-flex items-center gap-1 rounded border border-line bg-recessed px-1.5 py-0.5 text-[10px] font-medium text-stone-text transition hover:border-zinc-300 hover:text-ink"
                              >
                                <ShieldAlert className="size-2.5 text-brand" strokeWidth={1.75} />
                                Check
                              </button>
                            )}
                          </div>
                          {order.customerAddress ? (
                            <p className="mt-0.5 max-w-[220px] truncate text-[11px] text-muted">{order.customerAddress}</p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <p className="max-w-[180px] truncate font-bangla text-ink">{order.productName}</p>
                          <p className="mt-0.5 text-[11px] text-muted tabular-nums">
                            Qty {order.quantity} · {order.deliveryZone === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top font-medium text-ink tabular-nums">
                          {formatBDT(order.total)}
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <OrderStatusBadge status={order.status} />
                          {order.courierStatus ? (
                            <p className="mt-1 text-[11px] text-muted capitalize">
                              Courier: {order.courierStatus.replace(/_/g, " ")}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          {order.trackingCode || order.consignmentId ? (
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                {order.consignmentId ? (
                                  <span className="inline-flex items-center gap-1 rounded border border-line bg-recessed py-0.5 pr-1 pl-2 text-[11px] font-medium text-ink tabular-nums">
                                    <Truck className="size-3 text-brand" strokeWidth={1.75} />
                                    Parcel #{order.consignmentId}
                                    <CopyButton
                                      value={order.consignmentId}
                                      label={`Copy Parcel ID ${order.consignmentId}`}
                                      className="size-5"
                                    />
                                  </span>
                                ) : null}
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleSyncSingle(order)}
                                  title="Sync latest delivery status from courier"
                                  aria-label={`Sync courier status for ${order.id}`}
                                  className="inline-flex size-6 items-center justify-center rounded-md border border-line bg-surface text-stone-text transition-colors hover:border-zinc-300 hover:text-ink disabled:opacity-50"
                                >
                                  <RefreshCw className={`size-3 ${busy ? "animate-spin" : ""}`} strokeWidth={1.75} />
                                </button>
                              </div>
                              {order.trackingCode ? (
                                <div className="flex items-center gap-1">
                                  <a
                                    href={getCourierTrackingUrl(order)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:text-brand-hover hover:underline tabular-nums"
                                  >
                                    Track: {order.trackingCode}
                                    <ExternalLink className="size-3" strokeWidth={1.75} />
                                  </a>
                                  <CopyButton
                                    value={order.trackingCode}
                                    label={`Copy Tracking Code ${order.trackingCode}`}
                                    className="size-5"
                                  />
                                </div>
                              ) : null}
                              {order.courierSyncedAt ? (
                                <p className="text-[10px] text-muted tabular-nums">
                                  Synced {formatDateTime(order.courierSyncedAt)}
                                </p>
                              ) : null}
                            </div>
                          ) : order.status === "confirmed" || order.status === "pending" ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={busy}
                              onClick={() => handleSendToCourier(order)}
                            >
                              {busy ? (
                                <Loader2 className="size-3.5 animate-spin" strokeWidth={1.75} />
                              ) : (
                                <Truck className="size-3.5 text-brand" strokeWidth={1.75} />
                              )}
                              Send to {courierLabels[defaultCourier] || "Courier"}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right align-top">
                          <DropdownMenu
                            label={`Actions for ${order.id}`}
                            items={[
                              {
                                label: "Mark Confirmed",
                                icon: <CheckCircle2 className="size-3.5 text-brand" strokeWidth={1.75} />,
                                onSelect: () => handleStatusUpdate(order.id, "confirmed"),
                              },
                              {
                                label: "Mark Delivered",
                                icon: <PackageCheck className="size-3.5 text-emerald-700" strokeWidth={1.75} />,
                                onSelect: () => handleStatusUpdate(order.id, "delivered"),
                              },
                              {
                                label: "Mark Returned",
                                icon: <RotateCcw className="size-3.5 text-amber-600" strokeWidth={1.75} />,
                                onSelect: () => handleStatusUpdate(order.id, "returned"),
                              },
                              {
                                label: "Cancel Order",
                                icon: <XCircle className="size-3.5 text-stone-text" strokeWidth={1.75} />,
                                onSelect: () => handleStatusUpdate(order.id, "cancelled"),
                              },
                              blockedPhoneSet.has(order.customerPhone)
                                ? {
                                    label: "Unblock Number",
                                    icon: <ShieldCheck className="size-3.5 text-brand" strokeWidth={1.75} />,
                                    separatorBefore: true,
                                    onSelect: () => handleUnblockNumber(order.customerPhone),
                                  }
                                : {
                                    label: "Block Number",
                                    icon: <Ban className="size-3.5" strokeWidth={1.75} />,
                                    danger: true,
                                    separatorBefore: true,
                                    onSelect: () => handleBlockNumber(order),
                                  },
                            ]}
                          />
                        </td>
                      </tr>
                    );
                  })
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
