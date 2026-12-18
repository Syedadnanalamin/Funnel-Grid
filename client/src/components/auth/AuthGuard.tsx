"use client";

import { createContext, use, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getUserRole, homeForRole, useSession } from "@/lib/auth-client";
import { LogoMark } from "@/components/ui/Logo";
import type { AppUser, UserRole } from "@/types/user";

const CurrentUserContext = createContext<AppUser | null>(null);

export function useCurrentUser(): AppUser {
  const user = use(CurrentUserContext);
  if (!user) throw new Error("useCurrentUser must be used inside <AuthGuard>");
  return user;
}

interface AuthGuardProps {
  /** When set, only users with this role may access the subtree. */
  role?: UserRole;
  children: ReactNode;
}

/**
 * Client-side route protection backed by the Better Auth session on the Express API.
 * - No session  -> /login
 * - Wrong role  -> the user's own home (/dashboard or /admin)
 * NOTE: UI protection only. Every API route is independently protected on the server.
 */
export function AuthGuard({ role, children }: AuthGuardProps) {
  const router = useRouter();
  const { data, isPending } = useSession();
  const userRole = getUserRole(data?.user);
  const allowed = Boolean(data?.user) && (!role || userRole === role);

  useEffect(() => {
    if (isPending) return;
    if (!data?.user) {
      router.replace("/login");
    } else if (role && userRole !== role) {
      router.replace(homeForRole(userRole));
    }
  }, [isPending, data, role, userRole, router]);

  if (isPending || !allowed || !data?.user) {
    return <FullPageLoader label={isPending ? "Checking your session" : "Redirecting"} />;
  }

  const user: AppUser = {
    id: data.user.id,
    name: data.user.name,
    email: data.user.email,
    image: data.user.image ?? null,
    role: userRole,
  };

  return <CurrentUserContext value={user}>{children}</CurrentUserContext>;
}

function FullPageLoader({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas">
      <LogoMark className="animate-pulse" />
      <p className="text-[13px] text-muted">{label}…</p>
    </div>
  );
}
