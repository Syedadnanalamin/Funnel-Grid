"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  FilePlus2,
  Files,
  Globe2,
  LayoutDashboard,
  Menu,
  Package,
  Plug,
  ReceiptText,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ProgressMeter } from "@/components/ui/ProgressMeter";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { useCurrentUser } from "@/components/auth/AuthGuard";
import { MOCK_USAGE, PLANS } from "@/lib/mockData";
import { getClientUsage } from "@/lib/actions/billing.actions";
import { cn, formatDate, initials } from "@/lib/utils";
import type { UsageSummary } from "@/types/user";

type ShellVariant = "client" | "admin";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV: Record<ShellVariant, NavGroup[]> = {
  client: [
    {
      label: "Workspace",
      items: [
        { label: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
        { label: "My Pages", href: "/dashboard/pages", icon: Files, exact: true },
        { label: "New Page", href: "/dashboard/pages/new", icon: FilePlus2 },
      ],
    },
    {
      label: "Commerce",
      items: [
        { label: "Orders", href: "/dashboard/orders", icon: Package },
        { label: "Integrations", href: "/dashboard/integrations", icon: Plug },
        { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
      ],
    },
  ],
  admin: [
    {
      label: "Platform",
      items: [
        { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
        { label: "Clients", href: "/admin/clients", icon: Users },
        { label: "All Pages", href: "/admin/pages", icon: Globe2 },
        { label: "Subscriptions", href: "/admin/subscriptions", icon: ReceiptText },
      ],
    },
  ],
};

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavList({ variant, pathname, onNavigate }: { variant: ShellVariant; pathname: string | null; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-6">
      {NAV[variant].map((group) => (
        <div key={group.label}>
          <p className="px-2.5 pb-1.5 text-[11px] font-medium tracking-[0.06em] text-muted uppercase">{group.label}</p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = pathname ? isActive(pathname, item) : false;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors duration-150",
                      active
                        ? "border border-line bg-surface text-ink shadow-micro"
                        : "border border-transparent text-stone-text hover:bg-recessed hover:text-ink",
                    )}
                  >
                    <Icon
                      className={cn("size-4", active ? "text-brand" : "text-muted group-hover:text-stone-text")}
                      strokeWidth={1.75}
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function ActiveNavList(props: { variant: ShellVariant; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <NavList {...props} pathname={pathname} />;
}

function PlanQuotaCard() {
  const [usage, setUsage] = useState<UsageSummary>(MOCK_USAGE);

  useEffect(() => {
    let mounted = true;
    getClientUsage()
      .then((data) => {
        if (mounted) setUsage(data);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const plan = PLANS.find((item) => item.id === usage.plan);
  return (
    <div className="rounded-lg border border-line bg-surface p-3.5 shadow-micro">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold text-ink">{plan?.name ?? "Starter"} plan</span>
        <Link href="/dashboard/billing" className="text-xs font-medium text-brand hover:text-brand-hover">
          Upgrade
        </Link>
      </div>
      <p className="mt-0.5 text-[11px] text-muted tabular-nums">Renews {formatDate(usage.renewsAt)}</p>
      <div className="mt-3 flex flex-col gap-2.5">
        <ProgressMeter label="Active Pages" used={usage.activePagesUsed} total={usage.maxActivePages} tone="ink" size="sm" />
        <ProgressMeter label="AI Credits" used={usage.aiGenUsed} total={usage.aiGenLimit} size="sm" />
      </div>
    </div>
  );
}

function UserFooter() {
  const user = useCurrentUser();
  return (
    <div className="flex items-center gap-2.5 rounded-md px-1 py-1">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-recessed text-xs font-semibold text-ink">
        {initials(user.name) || "U"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-ink">{user.name}</p>
        <p className="truncate text-[11px] text-muted">{user.email}</p>
      </div>
      <SignOutButton compact />
    </div>
  );
}

function SidebarContent({ variant, onNavigate }: { variant: ShellVariant; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center border-b border-line px-4">
        <Logo href={variant === "admin" ? "/admin" : "/dashboard"} badge={variant === "admin" ? "ADMIN" : undefined} />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <Suspense fallback={<NavList variant={variant} pathname={null} />}>
          <ActiveNavList variant={variant} onNavigate={onNavigate} />
        </Suspense>
      </div>
      <div className="flex flex-col gap-3 border-t border-line p-3">
        {variant === "client" ? <PlanQuotaCard /> : null}
        <UserFooter />
      </div>
    </div>
  );
}

export function AppShell({ variant, children }: { variant: ShellVariant; children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-sidebar lg:block">
        <SidebarContent variant={variant} />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-sidebar px-4 lg:hidden">
        <Logo href={variant === "admin" ? "/admin" : "/dashboard"} badge={variant === "admin" ? "ADMIN" : undefined} />
        <button
          type="button"
          aria-label="Open navigation"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex size-9 items-center justify-center rounded-md border border-line bg-surface text-ink shadow-micro"
        >
          <Menu className="size-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-ink/30"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-line bg-sidebar shadow-pop">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setDrawerOpen(false)}
              className="absolute top-3 right-3 z-10 inline-flex size-8 items-center justify-center rounded-md text-muted hover:bg-recessed hover:text-ink"
            >
              <X className="size-4" strokeWidth={1.75} />
            </button>
            <SidebarContent variant={variant} onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">{children}</div>
    </div>
  );
}
