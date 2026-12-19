"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  PhoneMissed,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import {
  clearAllNotifications,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/actions/notifications.actions";

function formatRelativeTime(iso) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 45) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function NotificationIcon({ type }) {
  if (type === "new_order") {
    return (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-[#ECFDF5] text-[#065F46]">
        <ShoppingBag className="size-3.5" strokeWidth={1.75} />
      </span>
    );
  }
  if (type === "incomplete_lead") {
    return (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-amber-200 bg-amber-50 text-amber-700">
        <PhoneMissed className="size-3.5" strokeWidth={1.75} />
      </span>
    );
  }
  if (type === "courier_status") {
    return (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-[#E5E5E0] bg-[#F1F1EE] text-[#11181C]">
        <Truck className="size-3.5" strokeWidth={1.75} />
      </span>
    );
  }
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-[#E5E5E0] bg-[#FAF9F7] text-[#57534E]">
      <Bell className="size-3.5" strokeWidth={1.75} />
    </span>
  );
}

export function NotificationBell() {
  const router = useRouter();
  const containerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchLatest = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const data = await getNotifications(25);
      setItems(Array.isArray(data?.notifications) ? data.notifications : []);
      setUnreadCount(Number(data?.unreadCount ?? 0));
    } catch {
      // Silently ignore polling errors (e.g. unauthenticated or offline)
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLatest(false);
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        void fetchLatest(false);
      }
    }, 25000);
    return () => clearInterval(interval);
  }, [fetchLatest]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next) void fetchLatest(true);
  }

  async function handleClickItem(item) {
    if (!item.isRead) {
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
      markNotificationRead(item.id).catch(() => {});
    }
    setOpen(false);
    if (item.href) router.push(item.href);
  }

  async function handleMarkAllRead() {
    if (unreadCount === 0) return;
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    markAllNotificationsRead().catch(() => {});
  }

  async function handleClearAll() {
    if (items.length === 0) return;
    setItems([]);
    setUnreadCount(0);
    clearAllNotifications().catch(() => {});
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
        aria-expanded={open}
        className="relative inline-flex size-8 items-center justify-center rounded-md text-stone-text transition-colors hover:bg-recessed hover:text-ink"
      >
        <Bell className="size-4" strokeWidth={1.75} />
        {unreadCount > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white tabular-nums">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg border border-line bg-surface shadow-lg z-40 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line bg-[#FAF9F7] px-4 py-3">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-semibold tracking-[-0.01em] text-ink">
                Notifications
              </h3>
              {unreadCount > 0 ? (
                <span className="rounded-full border border-emerald-200 bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold text-[#065F46] tabular-nums">
                  {unreadCount} new
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 ? (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-brand transition hover:bg-[#ECFDF5]"
                >
                  <CheckCheck className="size-3" strokeWidth={1.75} />
                  Mark all read
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => fetchLatest(true)}
                title="Refresh notifications"
                className="inline-flex size-6 items-center justify-center rounded-md text-muted transition hover:bg-recessed hover:text-ink"
              >
                <RefreshCw className={`size-3 ${loading ? "animate-spin" : ""}`} strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-line">
            {items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell className="mx-auto size-5 text-muted" strokeWidth={1.5} />
                <p className="mt-2 text-xs font-medium text-ink">All caught up</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  New COD orders, incomplete leads, and courier delivery updates will appear here automatically.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleClickItem(item)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAF9F7] ${
                    !item.isRead ? "bg-[#ECFDF5]/35" : "bg-surface"
                  }`}
                >
                  <NotificationIcon type={item.type} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-ink tabular-nums">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[10px] text-muted tabular-nums">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-stone-text">
                      {item.message}
                    </p>
                  </div>
                  {!item.isRead ? (
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                  ) : null}
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          {items.length > 0 ? (
            <div className="flex items-center justify-between border-t border-line bg-[#FAF9F7] px-4 py-2">
              <span className="text-[10px] text-muted">Updates automatically</span>
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-stone-text transition hover:bg-recessed hover:text-rose-700"
              >
                <Trash2 className="size-3" strokeWidth={1.75} />
                Clear all
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
