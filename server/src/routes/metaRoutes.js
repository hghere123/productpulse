import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/filters",
  requireAuth,
  asyncHandler(async (_req, res) => {
    const users = await prisma.productUser.findMany({
      select: { segment: true, geography: true, device: true, acquisitionChannel: true }
    });

    const values = (key) => ["All", ...new Set(users.map((user) => user[key]).filter(Boolean))].sort((a, b) => (a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)));

    res.json({
      segments: values("segment"),
      geographies: values("geography"),
      devices: values("device"),
      channels: values("acquisitionChannel")
    });
  })
);

export default router;
