import cors from "cors";
import express from "express";
import morgan from "morgan";
import { env } from "./config/env.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import exportRoutes from "./routes/exportRoutes.js";
import metaRoutes from "./routes/metaRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(
  cors({
    origin: env.clientUrl
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === "test" ? "tiny" : "dev"));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "ProductPulse Analytics API",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/meta", metaRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/export", exportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
