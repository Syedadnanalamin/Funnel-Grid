import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AppShell } from "@/components/dashboard/AppShell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard role="admin">
      <AppShell variant="admin">{children}</AppShell>
    </AuthGuard>
  );
}
