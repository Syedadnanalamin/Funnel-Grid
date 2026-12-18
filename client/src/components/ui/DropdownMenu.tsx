"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MenuItem {
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
  danger?: boolean;
  separatorBefore?: boolean;
}

interface DropdownMenuProps {
  items: MenuItem[];
  trigger?: ReactNode;
  align?: "left" | "right";
  label?: string;
}

/** Lightweight row action menu (click outside / Escape to close). */
export function DropdownMenu({ items, trigger, align = "right", label = "Open actions" }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-flex">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-recessed hover:text-ink",
          open && "bg-recessed text-ink",
        )}
      >
        {trigger ?? <MoreHorizontal className="size-4" strokeWidth={1.75} />}
      </button>
      {open ? (
        <div
          role="menu"
          className={cn(
            "absolute top-9 z-30 min-w-44 rounded-lg border border-line bg-surface p-1 shadow-pop",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {items.map((item) => (
            <div key={item.label}>
              {item.separatorBefore ? <div className="my-1 h-px bg-line" /> : null}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  item.onSelect?.();
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors duration-100",
                  item.danger ? "text-rose-700 hover:bg-rose-50" : "text-ink hover:bg-recessed",
                )}
              >
                {item.icon}
                {item.label}
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
