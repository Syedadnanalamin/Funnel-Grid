import { AuthGuard } from "@/components/auth/AuthGuard";
import { AppShell } from "@/components/dashboard/AppShell";
export default function DashboardLayout({ children }) {
    return (<AuthGuard>
      <AppShell variant="client">{children}</AppShell>
    </AuthGuard>);
}
