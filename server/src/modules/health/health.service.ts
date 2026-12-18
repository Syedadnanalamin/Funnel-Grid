import type { HealthStatus } from "./health.interface";

const getHealthStatus = (): HealthStatus => {
  return {
    status: "ok",
    timestamp: new Date().toISOString(),
  };
};

export const healthService = {
  getHealthStatus,
};
