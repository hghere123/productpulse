import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/appError.js";
import { eventIngestSchema } from "../validators/analyticsValidators.js";

const router = Router();

router.post(
  "/ingest",
  requireAuth,
  requireRole("ADMIN", "ANALYST"),
  validate({ body: eventIngestSchema }),
  asyncHandler(async (req, res) => {
    const payload = req.validatedBody;
    const productUser = await prisma.productUser.findUnique({
      where: { externalId: payload.externalId }
    });

    if (!productUser) {
      throw new AppError(404, "Product user not found for externalId");
    }

    const event = await prisma.event.create({
      data: {
        productUserId: productUser.id,
        eventType: payload.eventType,
        featureName: payload.featureName,
        occurredAt: payload.occurredAt ? new Date(payload.occurredAt) : new Date(),
        revenue: payload.revenue,
        device: payload.device ?? productUser.device,
        geography: payload.geography ?? productUser.geography,
        acquisitionChannel: payload.acquisitionChannel ?? productUser.acquisitionChannel,
        metadata: payload.metadata
      }
    });

    await prisma.productUser.update({
      where: { id: productUser.id },
      data: { lastSeenAt: event.occurredAt }
    });

    res.status(201).json({ event });
  })
);

export default router;
