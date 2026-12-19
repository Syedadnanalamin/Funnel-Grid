"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Ban, CheckCircle2, Download, Loader2, RefreshCw, Search, Truck, XCircle } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { blockCustomer, getClientOrders, updateOrderStatus } from "@/lib/actions/orders.actions";
import { sendOrderToSteadfast } from "@/lib/actions/courier.actions";
import { ApiError } from "@/lib/core/apiClient";
import { formatBDT, formatDateTime } from "@/lib/utils";

function exportOrdersToCsv(orders) {
  const headers = ["Order ID", "Date", "Customer", "Phone", "Address", "Product", "Qty", "Zone", "Total (BDT)", "Status", "Tracking"];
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
      o.trackingCode ?? "",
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
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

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

  async function handleSendToSteadfast(order) {
    setError(null);
    try {
      const res = await sendOrderToSteadfast(order.id);
      setOrders((prev) =>
        prev.map((item) => (item.id === order.id ? { ...item, status: "shipped", trackingCode: res.trackingCode } : item)),
      );
      setNotice(`Queued ${order.id} for Steadfast (tracking ${res.trackingCode}).`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send order to Steadfast.");
    }
  }

  async function handleBlockNumber(order) {
    setError(null);
    try {
      await blockCustomer({
        type: "phone",
        value: order.customerPhone,
        reason: `Blocked from order ${order.id}`,
      });
      setNotice(`Blocked ${order.customerPhone}. Future orders from this number will be rejected.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to block number.");
    }
  }

  const counts = useMemo(() => {
    const map = { all: orders.length, incomplete: 0, pending: 0, confirmed: 0, shipped: 0, cancelled: 0 };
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
        order.productName.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, query]);

  return (
    <>
      <TopBar
        crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Orders" }]}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={loadOrders} disabled={loading}>
              <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} strokeWidth={1.75} />
              Refresh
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
          description="Confirm incoming COD orders, follow up on incomplete leads, and dispatch via Steadfast."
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
                { value: "incomplete", label: "Incomplete", count: counts.incomplete },
                { value: "pending", label: "Pending", count: counts.pending },
                { value: "confirmed", label: "Confirmed", count: counts.confirmed },
                { value: "shipped", label: "Shipped", count: counts.shipped },
                { value: "cancelled", label: "Cancelled", count: counts.cancelled },
              ]}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" strokeWidth={1.75} />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID, name, phone..."
                className="h-9 pl-8 text-[13px]"
              />
            </div>
            <Button
              variant="secondary"
              size="md"
              className="hidden sm:inline-flex"
              disabled={filtered.length === 0}
              onClick={() => exportOrdersToCsv(filtered)}
            >
              <Download className="size-3.5 text-stone-text" strokeWidth={1.75} />
              Export CSV
            </Button>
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
                  <th className="px-4 py-3">Courier</th>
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
                  filtered.map((order) => (
                    <tr key={order.id} className="transition-colors hover:bg-[#FCFCFB]">
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium text-ink tabular-nums">{order.id}</p>
                        <p className="mt-0.5 text-[11px] text-muted tabular-nums">{formatDateTime(order.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium text-ink">{order.customerName}</p>
                        <p className="mt-0.5 text-xs text-stone-text tabular-nums">{order.customerPhone}</p>
                        {order.customerAddress ? (
                          <p className="mt-0.5 max-w-[220px] truncate text-[11px] text-muted">{order.customerAddress}</p>
                        ) : (
                          <p className="mt-0.5 text-[11px] italic text-muted">Address not entered</p>
                        )}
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
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        {order.trackingCode ? (
                          <span className="inline-flex items-center gap-1.5 rounded border border-line bg-recessed px-2 py-1 text-[11px] font-medium text-ink tabular-nums">
                            <Truck className="size-3 text-brand" strokeWidth={1.75} />
                            {order.trackingCode}
                          </span>
                        ) : order.status === "confirmed" || order.status === "pending" ? (
                          <Button variant="secondary" size="sm" onClick={() => handleSendToSteadfast(order)}>
                            <Truck className="size-3.5 text-brand" strokeWidth={1.75} />
                            Send to Steadfast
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
                              label: "Cancel Order",
                              icon: <XCircle className="size-3.5 text-stone-text" strokeWidth={1.75} />,
                              onSelect: () => handleStatusUpdate(order.id, "cancelled"),
                            },
                            {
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
