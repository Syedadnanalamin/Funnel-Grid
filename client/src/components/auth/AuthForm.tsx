"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { authClient, getUserRole, homeForRole, signIn, signUp, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";

type Mode = "login" | "register";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Already signed in? Send them home.
  useEffect(() => {
    if (!sessionPending && session?.user) {
      router.replace(homeForRole(getUserRole(session.user)));
    }
  }, [session, sessionPending, router]);

  async function redirectByRole() {
    const { data } = await authClient.getSession();
    router.replace(homeForRole(getUserRole(data?.user)));
    router.refresh();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (mode === "register" && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === "login"
          ? await signIn.email({ email: email.trim(), password })
          : await signUp.email({ name: name.trim(), email: email.trim(), password });

      if (result.error) {
        setError(result.error.message ?? "Something went wrong. Please try again.");
        return;
      }
      await redirectByRole();
    } catch {
      setError("Unable to reach the server. Is the API running?");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {error ? (
        <div role="alert" className="flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] text-rose-700">
          <AlertCircle className="mt-px size-4 shrink-0" strokeWidth={1.75} />
          {error}
        </div>
      ) : null}

      {mode === "register" ? (
        <Field label="Full name" htmlFor="name">
          <Input
            id="name"
            autoComplete="name"
            placeholder="Rahim Uddin"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </Field>
      ) : null}

      <Field label="Email" htmlFor="email">
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@business.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </Field>

      <Field
        label="Password"
        htmlFor="password"
        hint={mode === "register" ? "At least 8 characters." : undefined}
        action={
          mode === "login" ? (
            <span className="text-xs text-muted">Forgot password? Contact support</span>
          ) : undefined
        }
      >
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="pr-10"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted transition-colors hover:text-ink"
          >
            {showPassword ? <EyeOff className="size-4" strokeWidth={1.75} /> : <Eye className="size-4" strokeWidth={1.75} />}
          </button>
        </div>
      </Field>

      <Button type="submit" size="lg" className="mt-2 w-full" disabled={submitting}>
        {submitting ? (
          <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
        ) : (
          <>
            {mode === "login" ? "Sign in" : "Create account"}
            <ArrowRight className="size-4" strokeWidth={1.75} />
          </>
        )}
      </Button>
    </form>
  );
}
