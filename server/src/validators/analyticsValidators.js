import { z } from "zod";

export const analyticsQuerySchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  segment: z.string().optional(),
  geography: z.string().optional(),
  device: z.string().optional(),
  channel: z.string().optional()
});

export const eventIngestSchema = z.object({
  externalId: z.string().min(3),
  eventType: z.enum([
    "LANDING_VIEW",
    "SIGNUP",
    "LOGIN",
    "ONBOARDING_COMPLETE",
    "FEATURE_USE",
    "CLICK",
    "PURCHASE",
    "SUBSCRIPTION_STARTED",
    "SUBSCRIPTION_CANCELLED",
    "SUPPORT_TICKET",
    "FAILED_LOGIN"
  ]),
  featureName: z.string().optional(),
  occurredAt: z.string().datetime().optional(),
  revenue: z.number().nonnegative().optional(),
  device: z.string().optional(),
  geography: z.string().optional(),
  acquisitionChannel: z.string().optional(),
  metadata: z.record(z.any()).optional()
});

export const predictionSchema = z.object({
  inactivityDays: z.number().nonnegative(),
  sessions30d: z.number().nonnegative(),
  featureAdoption: z.number().nonnegative(),
  failedLogins: z.number().nonnegative(),
  supportTickets: z.number().nonnegative(),
  purchases: z.number().nonnegative(),
  tenureDays: z.number().positive()
});
