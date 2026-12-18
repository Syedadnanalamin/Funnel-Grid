"use client";

import { useMemo, useState } from "react";
import { Ban, CheckCircle2, Download, Search, Truck, XCircle } from "lucide-react";
import { TopBar, PageContainer } from "@/components/dashboard/TopBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { MOCK_ORDERS } from "@/lib/mockData";
import { formatBDT, formatDateTime } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/order";

type FilterStatus = "all" | OrderStatus;

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  function showNotice(msg: string) {
    setNotice(msg);
  }

  function updateStatus(id: string, status: OrderStatus) {
    // TODO: PATCH /api/v1/client/orders/:orderId/status
    setOrders((prev) => prev.map((order) => (order.id === id ? { ...order, status } : order)));
    showNotice(`Order ${id} marked as ${status} (UI preview).`);
  }

  function sendToSteadfast(order: Order) {
    // TODO: POST /api/v1/client/orders/:orderId/courier
    const fakeCode = `SF-${Math.floor(88232000 + Math.random() * 999)}`;
    setOrders((prev) =>
      prev.map((item) => (item.id === order.id ? { ...item, status: "shipped", trackingCode: fakeCode } : item)),
    );
    showNotice(`Queued ${order.id} for Steadfast (mock tracking ${fakeCode}).`);
  }

  function blockNumber(order: Order) {
    // TODO: POST /api/v1/client/block
    showNotice(`Added ${order.customerPhone} to blocked numbers (UI preview).`);
  }

  const counts = useMemo(() => {
    const map: Record<FilterStatus, number> = {
      all: orders.length,
      incomplete: 0,
      pending: 0,
      confirmed: 0,
      shipped: 0,
      cancelled: 0,
    };
    for (const o of orders) map[o.status] += 1;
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
          <Button
            variant="secondary"
            size="sm"
            onClick={() => showNotice("CSV export is a UI stub — connect to GET /api/v1/client/orders?format=csv.")}
          >
            <Download className="size-3.5 text-stone-text" strokeWidth={1.75} />
            Export CSV
          </Button>
        }
      />

      <PageContainer>
        <PageHeader
          title="Orders"
          description="Confirm incoming COD orders, follow up on incomplete leads, and dispatch via Steadfast."
        />

        {notice ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-4 py-2.5 text-[13px] text-ink shadow-micro">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="text-xs font-medium text-muted hover:text-ink">
              Dismiss
            </button>
          </div>
        ) : null}

        {/* Filter bar + search */}
        <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="overflow-x-auto pb-1 xl:pb-0">
            <SegmentedControl<FilterStatus>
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
              onClick={() => showNotice("CSV export is a UI stub — connect to GET /api/v1/client/orders?format=csv.")}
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
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-muted">
                      No orders match the current filter.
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
                          <Button variant="secondary" size="sm" onClick={() => sendToSteadfast(order)}>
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
                              onSelect: () => updateStatus(order.id, "confirmed"),
                            },
                            {
                              label: "Cancel Order",
                              icon: <XCircle className="size-3.5 text-stone-text" strokeWidth={1.75} />,
                              onSelect: () => updateStatus(order.id, "cancelled"),
                            },
                            {
                              label: "Block Number",
                              icon: <Ban className="size-3.5" strokeWidth={1.75} />,
                              danger: true,
                              separatorBefore: true,
                              onSelect: () => blockNumber(order),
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
