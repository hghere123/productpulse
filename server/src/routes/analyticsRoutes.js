import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  getCohorts,
  getExperimentAnalysis,
  getFunnel,
  getKpiSummary,
  getTimeSeries
} from "../services/analyticsService.js";
import { getChurnOverview, scoreUser } from "../services/churnService.js";
import { analyticsQuerySchema, predictionSchema } from "../validators/analyticsValidators.js";

const router = Router();

router.use(requireAuth);

router.get(
  "/kpis",
  validate({ query: analyticsQuerySchema }),
  asyncHandler(async (req, res) => {
    res.json(await getKpiSummary(req.validatedQuery));
  })
);

router.get(
  "/timeseries",
  validate({ query: analyticsQuerySchema }),
  asyncHandler(async (req, res) => {
    res.json({ series: await getTimeSeries(req.validatedQuery) });
  })
);

router.get(
  "/funnel",
  validate({ query: analyticsQuerySchema }),
  asyncHandler(async (req, res) => {
    res.json({ steps: await getFunnel(req.validatedQuery) });
  })
);

router.get(
  "/cohorts",
  validate({ query: analyticsQuerySchema }),
  asyncHandler(async (req, res) => {
    res.json({ cohorts: await getCohorts(req.validatedQuery) });
  })
);

router.get(
  "/experiments",
  requireRole("ADMIN", "ANALYST"),
  asyncHandler(async (_req, res) => {
    res.json({ experiment: await getExperimentAnalysis() });
  })
);

router.get(
  "/churn",
  validate({ query: analyticsQuerySchema }),
  asyncHandler(async (req, res) => {
    res.json(await getChurnOverview(req.validatedQuery));
  })
);

router.post(
  "/churn/predict",
  requireRole("ADMIN", "ANALYST"),
  validate({ body: predictionSchema }),
  asyncHandler(async (req, res) => {
    res.json(scoreUser(req.validatedBody));
  })
);

export default router;
