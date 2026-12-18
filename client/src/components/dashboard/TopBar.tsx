import type { ReactNode } from "react";
import { Bell, Search } from "lucide-react";
import { Breadcrumbs, type Crumb } from "@/components/ui/PageHeader";
import { cn } from "@/lib/utils";

/** Sticky header with breadcrumbs on the left and a quick action bar on the right. */
export function TopBar({ crumbs, actions, className }: { crumbs: Crumb[]; actions?: ReactNode; className?: string }) {
  return (
    <header
      className={cn(
        "sticky top-14 z-20 flex h-14 items-center justify-between gap-4 border-b border-line bg-surface px-4 sm:px-6 lg:top-0",
        className,
      )}
    >
      <Breadcrumbs items={crumbs} className="min-w-0 truncate" />
      <div className="flex items-center gap-2">
        <div className="hidden h-8 w-56 items-center gap-2 rounded-md border border-line bg-recessed px-2.5 text-[13px] text-muted md:flex">
          <Search className="size-3.5" strokeWidth={1.75} />
          <span className="flex-1">Search…</span>
          <kbd className="rounded border border-line bg-surface px-1 text-[10px] font-medium text-stone-text">Ctrl K</kbd>
        </div>
        <button
          type="button"
          aria-label="Notifications"
          className="relative hidden size-8 items-center justify-center rounded-md text-stone-text transition-colors hover:bg-recessed hover:text-ink sm:inline-flex"
        >
          <Bell className="size-4" strokeWidth={1.75} />
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-brand" />
        </button>
        {actions}
      </div>
    </header>
  );
}

export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <main className={cn("mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:py-8", className)}>{children}</main>;
}
