import type { Request, Response } from "express";

/**
 * Placeholder handler for routes that are scaffolded but not built yet.
 * Replace each usage with a real controller when implementing the feature.
 */
export const notImplemented =
  (feature: string) =>
  (_req: Request, res: Response): void => {
    res.status(501).json({
      success: false,
      message: "Not implemented yet",
      feature,
    });
  };
