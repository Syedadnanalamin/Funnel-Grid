import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { API_URL } from "./config";
import type { UserRole } from "@/types/user";

/**
 * Better Auth client. Auth endpoints live on the Express API at `${API_URL}/api/auth/*`.
 * Cookies are sent cross-origin thanks to `credentials: "include"` + CORS credentials on the server.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false, input: false },
      },
    }),
  ],
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;

export function getUserRole(user: { role?: string | null } | null | undefined): UserRole {
  return user?.role === "admin" ? "admin" : "client";
}

export function homeForRole(role: UserRole): string {
  return role === "admin" ? "/admin" : "/dashboard";
}
