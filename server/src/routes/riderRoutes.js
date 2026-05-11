import { OrderStatus, Role } from "@prisma/client";
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { getRiderOrders } from "../services/orderService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/appError.js";
import { availabilitySchema, orderIdParamSchema } from "../validators/riderValidators.js";

const router = Router();

router.use(requireAuth, requireRole(Role.RIDER));

router.patch(
  "/availability",
  validate({ body: availabilitySchema }),
  asyncHandler(async (req, res) => {
    const rider = await prisma.user.update({
      where: { id: req.user.id },
      data: { isAvailable: req.validatedBody.isAvailable },
      include: { society: true }
    });

    res.json({ user: rider });
  })
);

router.get(
  "/orders",
  asyncHandler(async (req, res) => {
    const orders = await getRiderOrders(req.user.id);
    res.json({ orders });
  })
);

async function getAssignedOrder(orderId, riderId) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (!order || order.riderId !== riderId) {
    throw new AppError(404, "Assigned order not found");
  }

  return order;
}

router.patch(
  "/orders/:id/accept",
  validate({ params: orderIdParamSchema }),
  asyncHandler(async (req, res) => {
    const order = await getAssignedOrder(req.validatedParams.id, req.user.id);
    if (order.status !== OrderStatus.ASSIGNED) {
      throw new AppError(409, "Only assigned orders can be accepted");
    }

    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.ACCEPTED }
    });

    res.json({ order: updatedOrder });
  })
);

router.patch(
  "/orders/:id/pickup",
  validate({ params: orderIdParamSchema }),
  asyncHandler(async (req, res) => {
    const order = await getAssignedOrder(req.validatedParams.id, req.user.id);
    if (order.status !== OrderStatus.ACCEPTED) {
      throw new AppError(409, "Only accepted orders can be marked as picked up");
    }

    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.PICKED_UP,
        pickedUpAt: new Date()
      }
    });

    res.json({ order: updatedOrder });
  })
);

router.patch(
  "/orders/:id/deliver",
  validate({ params: orderIdParamSchema }),
  asyncHandler(async (req, res) => {
    const order = await getAssignedOrder(req.validatedParams.id, req.user.id);
    if (order.status !== OrderStatus.PICKED_UP) {
      throw new AppError(409, "Only picked up orders can be delivered");
    }

    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.DELIVERED,
        deliveredAt: new Date()
      }
    });

    res.json({ order: updatedOrder });
  })
);

export default router;
