import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { UserRole } from "../config/auth";
import { requireAuth } from "./auth.middleware";

/**
 * Ensures the request has a valid session AND the user has one of the allowed roles.
 * Usage: router.get("/admin/clients", requireRole("admin"), handler)
 */
export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const checkRole = () => {
      const role = (req.authUser?.role ?? "client") as UserRole;
      if (!roles.includes(role)) {
        res.status(403).json({ success: false, message: "Forbidden: insufficient role" });
        return;
      }
      next();
    };

    if (req.authUser) {
      checkRole();
      return;
    }

    void requireAuth(req, res, (error?: unknown) => {
      if (error) {
        next(error);
        return;
      }
      checkRole();
    });
  };
}
