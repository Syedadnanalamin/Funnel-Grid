import type { Request, Response } from "express";
import { healthService } from "./health.service";

const checkHealth = (_req: Request, res: Response) => {
  const data = healthService.getHealthStatus();
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    data,
  });
};

export const healthController = {
  checkHealth,
};
