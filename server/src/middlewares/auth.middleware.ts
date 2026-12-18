import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../config/auth";

/**
 * Resolves the Better Auth session from the incoming cookies and attaches
 * `req.authUser` / `req.authSession`. Responds 401 when no valid session exists.
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      res.status(401).json({ success: false, message: "Unauthorized: please sign in" });
      return;
    }

    req.authUser = session.user;
    req.authSession = session.session;
    next();
  } catch (error) {
    next(error);
  }
}

export { requireRole } from "./role.middleware";
