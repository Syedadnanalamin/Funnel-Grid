import type { AuthSession } from "../config/auth";

declare global {
  namespace Express {
    interface Request {
      /** Populated by `requireAuth` / `requireRole` middlewares. */
      authUser?: AuthSession["user"];
      authSession?: AuthSession["session"];
    }
  }
}

export {};
