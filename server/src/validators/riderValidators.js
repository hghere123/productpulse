import { z } from "zod";

export const availabilitySchema = z.object({
  isAvailable: z.boolean()
});

export const orderIdParamSchema = z.object({
  id: z.coerce.number().int().positive()
});
