"use client";

import { Ban, Loader2, ShieldCheck, X } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

export function BlockedNumbersModal({
  open,
  items,
  unblockingValue,
  onClose,
  onUnblock,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg border border-[#E5E5E0] bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#E5E5E0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-700">
              <Ban className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-[-0.015em] text-[#11181C]">
                Blocked Numbers
              </h3>
              <p className="text-xs text-[#57534E] tabular-nums">
                {items.length} blocked {items.length === 1 ? "customer" : "customers"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#8A8680] transition hover:bg-[#F1F1EE] hover:text-[#11181C]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="py-10 text-center">
              <ShieldCheck className="mx-auto h-6 w-6 text-[#065F46]" strokeWidth={1.75} />
              <p className="mt-2 text-sm font-medium text-[#11181C]">No blocked numbers</p>
              <p className="mt-1 text-xs text-[#8A8680]">
                Customers you block from Orders or Fraud Check will appear here so you can unblock them anytime.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E5E0] rounded-md border border-[#E5E5E0]">
              {items.map((item) => {
                const busy = unblockingValue === item.value;
                return (
                  <div
                    key={`${item.type}-${item.value}`}
                    className="flex items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#11181C] tabular-nums">
                        {item.value}
                      </p>
                      {item.reason ? (
                        <p className="mt-0.5 truncate text-[11px] text-[#57534E]">{item.reason}</p>
                      ) : null}
                      <p className="mt-0.5 text-[10px] text-[#8A8680] tabular-nums">
                        Blocked {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onUnblock(item.value, item.type)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-medium text-[#065F46] transition hover:bg-emerald-100 disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      Unblock
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end border-t border-[#E5E5E0] bg-[#FAF9F7] px-5 py-3 rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#E5E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#11181C] transition hover:border-zinc-300"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
