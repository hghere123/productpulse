import { DishStatus, OrderStatus, Role } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/appError.js";
import { haversineDistanceKm } from "../utils/geo.js";

const orderInclude = {
  dish: {
    include: {
      chef: {
        select: {
          id: true,
          name: true,
          lat: true,
          lng: true
        }
      }
    }
  },
  resident: {
    select: {
      id: true,
      name: true,
      lat: true,
      lng: true
    }
  },
  rider: {
    select: {
      id: true,
      name: true,
      isAvailable: true
    }
  },
  chef: {
    select: {
      id: true,
      name: true
    }
  },
  society: true
};

async function findNearestRider(tx, societyId, chefLocation) {
  const riders = await tx.user.findMany({
    where: {
      societyId,
      role: Role.RIDER,
      isAvailable: true,
      riderOrders: {
        none: {
          status: {
            in: [OrderStatus.ASSIGNED, OrderStatus.ACCEPTED, OrderStatus.PICKED_UP]
          }
        }
      }
    },
    select: {
      id: true,
      name: true,
      lat: true,
      lng: true
    }
  });

  return (
    riders
      .map((rider) => ({
        ...rider,
        distanceKm: haversineDistanceKm(
          { lat: rider.lat, lng: rider.lng },
          { lat: chefLocation.lat, lng: chefLocation.lng }
        )
      }))
      .filter((rider) => rider.distanceKm <= 2)
      .sort((a, b) => a.distanceKm - b.distanceKm)[0] ?? null
  );
}

export async function placeOrderForResident({ residentId, dishId }) {
  return prisma.$transaction(async (tx) => {
    const resident = await tx.user.findUnique({
      where: { id: residentId }
    });

    if (!resident || resident.role !== Role.RESIDENT) {
      throw new AppError(403, "Only residents can place orders");
    }

    const dish = await tx.dish.findUnique({
      where: { id: dishId },
      include: {
        chef: {
          select: {
            id: true,
            name: true,
            lat: true,
            lng: true
          }
        }
      }
    });

    if (!dish) {
      throw new AppError(404, "Dish not found");
    }

    if (dish.societyId !== resident.societyId) {
      throw new AppError(403, "You can only order from your own society");
    }

    if (dish.status !== DishStatus.ACTIVE || dish.quantity <= 0) {
      throw new AppError(409, "This dish is sold out");
    }

    const assignedRider = await findNearestRider(tx, resident.societyId, {
      lat: dish.chef.lat,
      lng: dish.chef.lng
    });

    const updatedDish = await tx.dish.update({
      where: { id: dish.id },
      data: {
        quantity: dish.quantity - 1,
        status: dish.quantity - 1 <= 0 ? DishStatus.SOLD_OUT : DishStatus.ACTIVE
      }
    });

    const order = await tx.order.create({
      data: {
        dishId: dish.id,
        chefId: dish.chefId,
        residentId: resident.id,
        riderId: assignedRider?.id ?? null,
        societyId: resident.societyId,
        quantity: 1,
        totalPrice: dish.price,
        status: assignedRider ? OrderStatus.ASSIGNED : OrderStatus.UNASSIGNED
      },
      include: orderInclude
    });

    return {
      ...order,
      assignment: assignedRider
        ? {
            riderId: assignedRider.id,
            riderName: assignedRider.name,
            distanceKm: Number(assignedRider.distanceKm.toFixed(2))
          }
        : null,
      dish: {
        ...order.dish,
        quantity: updatedDish.quantity,
        status: updatedDish.status
      }
    };
  });
}

export function getResidentOrders(residentId) {
  return prisma.order.findMany({
    where: { residentId },
    include: orderInclude,
    orderBy: { createdAt: "desc" }
  });
}

export function getRiderOrders(riderId) {
  return prisma.order.findMany({
    where: { riderId },
    include: orderInclude,
    orderBy: { createdAt: "desc" }
  });
}
