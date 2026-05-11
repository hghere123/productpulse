import { z } from "zod";

export const residentFeedQuerySchema = z.object({
  veg: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === "true")),
  highProtein: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true"),
  lowCalorie: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true")
});

export const createOrderSchema = z.object({
  dishId: z.coerce.number().int().positive()
});
