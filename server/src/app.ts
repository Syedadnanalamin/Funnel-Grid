import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import { healthRoute } from "./modules/health/health.route";

const app: Express = express();

app.use(express.json());
app.use(cors());

// Feature module routes
app.use("/api/v1/health", healthRoute);

app.get("/", (_req: Request, res: Response) => {
  res.json({ message: "Server is running" });
});

export default app;
