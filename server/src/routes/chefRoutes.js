import { DishStatus, Role } from "@prisma/client";
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { estimateNutrition } from "../services/nutritionService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/appError.js";
import { createDishSchema, dishIdParamSchema } from "../validators/chefValidators.js";

const router = Router();

router.use(requireAuth, requireRole(Role.CHEF));

router.post(
  "/dishes",
  upload.single("image"),
  asyncHandler(async (req, res) => {
    const parsed = createDishSchema.parse(req.body);
    const nutrition = estimateNutrition({
      dishName: parsed.name,
      isVeg: parsed.isVeg,
      inputTags: parsed.tags
    });

    const dish = await prisma.dish.create({
      data: {
        chefId: req.user.id,
        societyId: req.user.societyId,
        name: parsed.name,
        price: parsed.price,
        quantity: parsed.quantity,
        imageUrl: req.file ? `/uploads/${req.file.filename}` : "/uploads/placeholder-meal.svg",
        isVeg: typeof parsed.isVeg === "boolean" ? parsed.isVeg : null,
        tags: nutrition.tags,
        estimatedCalories: nutrition.estimatedCalories,
        healthScore: nutrition.healthScore,
        status: DishStatus.ACTIVE
      }
    });

    res.status(201).json({ dish });
  })
);

router.get(
  "/dishes",
  asyncHandler(async (req, res) => {
    const dishes = await prisma.dish.findMany({
      where: { chefId: req.user.id },
      orderBy: { createdAt: "desc" }
    });

    res.json({ dishes });
  })
);

router.patch(
  "/dishes/:id/soldout",
  asyncHandler(async (req, res) => {
    const { id } = dishIdParamSchema.parse(req.params);
    const dish = await prisma.dish.findUnique({ where: { id } });

    if (!dish || dish.chefId !== req.user.id) {
      throw new AppError(404, "Dish not found");
    }

    const updatedDish = await prisma.dish.update({
      where: { id },
      data: {
        quantity: 0,
        status: DishStatus.SOLD_OUT
      }
    });

    res.json({ dish: updatedDish });
  })
);

export default router;
