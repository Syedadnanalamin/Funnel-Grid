import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink shadow-micro placeholder:text-muted transition-[border-color,box-shadow] duration-150 hover:border-zinc-300 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:cursor-not-allowed disabled:bg-recessed";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(inputClass, "h-auto min-h-24 py-2.5 leading-relaxed", className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("text-[13px] font-medium text-ink", className)} {...props} />;
}

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Field({ label, htmlFor, hint, error, action, children, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between">
        <Label htmlFor={htmlFor}>{label}</Label>
        {action}
      </div>
      {children}
      {error ? (
        <p className="text-xs text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/** Input with a fixed prefix (currency, URL host, +880...) */
export function PrefixInput({
  prefix,
  className,
  ...props
}: ComponentProps<"input"> & { prefix: string }) {
  return (
    <div
      className={cn(
        "flex h-10 w-full items-center overflow-hidden rounded-md border border-line bg-surface shadow-micro transition-[border-color,box-shadow] duration-150 hover:border-zinc-300 focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/15",
        className,
      )}
    >
      <span className="flex h-full items-center border-r border-line bg-recessed px-3 text-[13px] text-stone-text tabular-nums">
        {prefix}
      </span>
      <input className="h-full w-full bg-transparent px-3 text-sm text-ink placeholder:text-muted focus:outline-none" {...props} />
    </div>
  );
}
