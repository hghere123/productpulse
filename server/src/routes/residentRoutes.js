import { DishStatus, Role } from "@prisma/client";
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { placeOrderForResident, getResidentOrders } from "../services/orderService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createOrderSchema, residentFeedQuerySchema } from "../validators/residentValidators.js";

const router = Router();

router.use(requireAuth, requireRole(Role.RESIDENT));

router.get(
  "/feed",
  validate({ query: residentFeedQuerySchema }),
  asyncHandler(async (req, res) => {
    const { veg, highProtein, lowCalorie } = req.validatedQuery;
    const dishes = await prisma.dish.findMany({
      where: {
        societyId: req.user.societyId,
        status: DishStatus.ACTIVE,
        quantity: { gt: 0 },
        ...(typeof veg === "boolean" ? { isVeg: veg } : {}),
        ...(highProtein ? { tags: { has: "high-protein" } } : {}),
        ...(lowCalorie ? { tags: { has: "low-calorie" } } : {})
      },
      include: {
        chef: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json({ dishes });
  })
);

router.post(
  "/orders",
  validate({ body: createOrderSchema }),
  asyncHandler(async (req, res) => {
    const order = await placeOrderForResident({
      residentId: req.user.id,
      dishId: req.validatedBody.dishId
    });

    res.status(201).json({ order });
  })
);

router.get(
  "/orders",
  asyncHandler(async (req, res) => {
    const orders = await getResidentOrders(req.user.id);
    res.json({ orders });
  })
);

export default router;
