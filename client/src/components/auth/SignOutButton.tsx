"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function SignOutButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    try {
      await signOut();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={pending}
      aria-label="Sign out"
      title="Sign out"
      className={cn(
        "inline-flex items-center gap-2 rounded-md text-[13px] font-medium text-stone-text transition-colors duration-150 hover:bg-recessed hover:text-ink disabled:opacity-60",
        compact ? "size-8 justify-center" : "h-8 px-2.5",
        className,
      )}
    >
      <LogOut className="size-4" strokeWidth={1.75} />
      {compact ? null : pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
