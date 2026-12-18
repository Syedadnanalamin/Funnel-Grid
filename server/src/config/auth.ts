import { betterAuth } from "better-auth";
import { pool } from "./db";
import { env } from "./env";

export const USER_ROLES = ["client", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const auth = betterAuth({
  database: pool,
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: env.clientOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "client",
        // Users can never assign their own role during sign-up / update.
        input: false,
      },
    },
  },
  advanced: env.isProduction
    ? {
        // Client and API usually live on different domains in production.
        defaultCookieAttributes: { sameSite: "none", secure: true },
      }
    : undefined,
});

export type AuthSession = typeof auth.$Infer.Session;
export type AuthUser = AuthSession["user"];
