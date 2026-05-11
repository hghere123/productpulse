import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/societies",
  asyncHandler(async (_req, res) => {
    const societies = await prisma.society.findMany({
      orderBy: { name: "asc" }
    });

    res.json({ societies });
  })
);

export default router;
