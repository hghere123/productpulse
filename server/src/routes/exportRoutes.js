import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { getKpiSummary } from "../services/analyticsService.js";
import { analyticsQuerySchema } from "../validators/analyticsValidators.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/kpis.csv",
  requireAuth,
  requireRole("ADMIN", "ANALYST"),
  validate({ query: analyticsQuerySchema }),
  asyncHandler(async (req, res) => {
    const { cards } = await getKpiSummary(req.validatedQuery);
    const rows = Object.entries(cards).map(([metric, value]) => `${metric},${value}`);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=productpulse-kpis.csv");
    res.send(["metric,value", ...rows].join("\n"));
  })
);

export default router;
