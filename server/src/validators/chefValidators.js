import { z } from "zod";

export const createDishSchema = z.object({
  name: z.string().trim().min(2).max(120),
  price: z.coerce.number().int().positive().max(5000),
  quantity: z.coerce.number().int().positive().max(50),
  isVeg: z
    .union([z.boolean(), z.enum(["true", "false"]), z.literal("")])
    .optional()
    .transform((value) => {
      if (value === "" || value === undefined) {
        return undefined;
      }

      if (typeof value === "boolean") {
        return value;
      }

      return value === "true";
    }),
  tags: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : []
    )
});

export const dishIdParamSchema = z.object({
  id: z.coerce.number().int().positive()
});
