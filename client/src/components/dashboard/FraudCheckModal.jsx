"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  X,
} from "lucide-react";

const RISK_STYLES = {
  blocked: {
    pill: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-600",
    bar: "bg-rose-600",
  },
  high_risk: {
    pill: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
  },
  medium_risk: {
    pill: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
  },
  trusted: {
    pill: "border-emerald-200 bg-[#ECFDF5] text-[#065F46]",
    dot: "bg-[#065F46]",
    bar: "bg-[#065F46]",
  },
  new: {
    pill: "border-[#E5E5E0] bg-[#F1F1EE] text-[#57534E]",
    dot: "bg-[#8A8680]",
    bar: "bg-[#8A8680]",
  },
};

export function FraudRiskBadge({ result, onClick }) {
  if (!result) return null;
  const style = RISK_STYLES[result.riskLevel] || RISK_STYLES.new;

  return (
    <button
      type="button"
      onClick={onClick}
      title="View Steadfast delivery-ratio & fraud report"
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums transition hover:opacity-85 ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      <span>{result.riskLabel}</span>
    </button>
  );
}

export function FraudCheckModal({
  open,
  phone,
  loading,
  error,
  result,
  blocking,
  onClose,
  onBlock,
  onUnblock,
}) {
  if (!open) return null;

  const style = result ? RISK_STYLES[result.riskLevel] || RISK_STYLES.new : RISK_STYLES.new;
  const cancelRate =
    result?.cancellationRatio !== null && result?.cancellationRatio !== undefined
      ? result.cancellationRatio
      : result?.returnRatio ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg border border-[#E5E5E0] bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E5E0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E5E0] bg-[#FAF9F7] text-[#11181C]">
              <ShieldAlert className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-[-0.015em] text-[#11181C]">
                Courier Fraud Check
              </h3>
              <p className="text-xs text-[#57534E] tabular-nums">
                {phone} · Steadfast Direct API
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

        {/* Body */}
        <div className="px-5 py-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#065F46]" strokeWidth={1.75} />
              <p className="mt-3 text-sm font-medium text-[#11181C]">
                Checking Steadfast delivery history...
              </p>
              <p className="mt-1 text-xs text-[#8A8680] tabular-nums">{phone}</p>
            </div>
          ) : error ? (
            <div className="rounded-md border border-rose-200 bg-rose-50/70 p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" strokeWidth={1.75} />
                <div className="space-y-2 text-xs text-rose-800">
                  <p className="font-medium">{error}</p>
                  {error.toLowerCase().includes("integrations") && (
                    <Link
                      href="/dashboard/integrations"
                      className="inline-flex items-center rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-[#11181C] transition hover:border-zinc-300"
                    >
                      Open Integrations
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ) : result ? (
            <div className="space-y-4">
              {/* Risk Summary Row */}
              <div className="flex items-center justify-between rounded-md border border-[#E5E5E0] bg-[#FAF9F7] px-3.5 py-3">
                <div className="flex items-center gap-2">
                  {result.riskLevel === "trusted" ? (
                    <ShieldCheck className="h-4 w-4 text-[#065F46]" strokeWidth={1.75} />
                  ) : result.riskLevel === "new" ? (
                    <ShieldQuestion className="h-4 w-4 text-[#57534E]" strokeWidth={1.75} />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-rose-600" strokeWidth={1.75} />
                  )}
                  <span className="text-xs font-medium text-[#57534E]">Risk Assessment</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tabular-nums ${style.pill}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                  {result.riskLabel}
                </span>
              </div>

              {/* Delivery Ratio Meter */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#57534E]">Delivery Success Rate</span>
                  <span className="font-semibold text-[#11181C] tabular-nums">
                    {result.deliveryRatio !== null ? `${result.deliveryRatio}%` : "No data"}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F1EE]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                    style={{
                      width: `${result.deliveryRatio !== null ? Math.max(4, Math.min(100, result.deliveryRatio)) : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* 3-Metric Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-md border border-[#E5E5E0] bg-white p-3">
                  <p className="text-[11px] text-[#8A8680]">Delivery</p>
                  <p className="mt-1 text-base font-semibold text-[#11181C] tabular-nums">
                    {result.deliveryRatio !== null ? `${result.deliveryRatio}%` : "—"}
                  </p>
                </div>
                <div className="rounded-md border border-[#E5E5E0] bg-white p-3">
                  <p className="text-[11px] text-[#8A8680]">Cancel / Return</p>
                  <p className="mt-1 text-base font-semibold text-[#11181C] tabular-nums">
                    {cancelRate !== null ? `${cancelRate}%` : "—"}
                  </p>
                </div>
                <div className="rounded-md border border-[#E5E5E0] bg-white p-3">
                  <p className="text-[11px] text-[#8A8680]">Parcel Volume</p>
                  <p className="mt-1 text-base font-semibold text-[#11181C] tabular-nums">
                    {result.volumeRange || "—"}
                  </p>
                  {result.volumeBand && (
                    <p className="text-[10px] capitalize text-[#8A8680]">{result.volumeBand} volume</p>
                  )}
                </div>
              </div>

              {/* Fraud Reports Breakdown */}
              <div className="rounded-md border border-[#E5E5E0] bg-[#F6F6F4] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#11181C]">
                    Seller Fraud Reports
                  </span>
                  <span className="rounded-full border border-[#E5E5E0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#11181C] tabular-nums">
                    {result.totalReports} total
                  </span>
                </div>

                {result.fraudCategories?.length > 0 ? (
                  <div className="mt-2.5 divide-y divide-[#E5E5E0] rounded-md border border-[#E5E5E0] bg-white">
                    {result.fraudCategories.map((cat) => (
                      <div
                        key={cat.key}
                        className="flex items-center justify-between px-3 py-2 text-xs"
                      >
                        <span className="text-[#57534E]">{cat.label}</span>
                        <span className="font-semibold text-rose-700 tabular-nums">
                          {cat.count}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#57534E]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#065F46]" strokeWidth={1.75} />
                    <span>No negative seller reports recorded on Steadfast.</span>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#E5E5E0] bg-[#FAF9F7] px-5 py-3 rounded-b-lg">
          <span className="text-[11px] text-[#8A8680]">
            Free via your Steadfast API
          </span>
          <div className="flex items-center gap-2">
            {result && !result.isBlocked && onBlock && (
              <button
                type="button"
                disabled={blocking}
                onClick={() => onBlock(result.phone)}
                className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
              >
                {blocking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <Ban className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                Block Number
              </button>
            )}
            {result?.isBlocked && onUnblock && (
              <button
                type="button"
                disabled={blocking}
                onClick={() => onUnblock(result.phone)}
                className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-[#ECFDF5] px-3 py-1.5 text-xs font-medium text-[#065F46] transition hover:bg-emerald-100 disabled:opacity-50"
              >
                {blocking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                Unblock Number
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#E5E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#11181C] transition hover:border-zinc-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
