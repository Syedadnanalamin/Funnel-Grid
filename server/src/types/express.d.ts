import "express";
import type { UserPayload } from "./index";

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}
