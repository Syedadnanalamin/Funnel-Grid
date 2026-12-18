import type { NextFunction, Request, Response } from "express";
import type { Role } from "../types";

export const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const accessToken = req.headers.authorization;

    if (!accessToken) {
      res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
      return;
    }

    // TODO: Verify JWT token, load user, and check `roles` permissions
    void roles;
    next();
  };
};
