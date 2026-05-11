import cors from "cors";
import express from "express";
import morgan from "morgan";
import path from "path";
import { env } from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import chefRoutes from "./routes/chefRoutes.js";
import metaRoutes from "./routes/metaRoutes.js";
import residentRoutes from "./routes/residentRoutes.js";
import riderRoutes from "./routes/riderRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(
  cors({
    origin: env.clientUrl
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use("/uploads", express.static(path.resolve(env.serverRoot, env.uploadDir)));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/meta", metaRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/chef", chefRoutes);
app.use("/api/resident", residentRoutes);
app.use("/api/rider", riderRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
