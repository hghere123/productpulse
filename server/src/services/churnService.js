import { prisma } from "../lib/prisma.js";
import { buildUserFilter, percent } from "./filterService.js";

export async function getChurnOverview(query = {}) {
  const userWhere = buildUserFilter(query);
  const [scores, modelMetrics] = await Promise.all([
    prisma.churnRiskScore.findMany({
      where: { productUser: userWhere },
      include: {
        productUser: {
          select: {
            id: true,
            externalId: true,
            name: true,
            email: true,
            segment: true,
            geography: true,
            device: true,
            acquisitionChannel: true,
            plan: true,
            lastSeenAt: true,
            lifetimeValue: true
          }
        }
      },
      orderBy: { score: "desc" },
      take: 300
    }),
    prisma.modelMetric.findMany({ orderBy: { accuracy: "desc" } })
  ]);

  const distribution = ["LOW", "MEDIUM", "HIGH"].map((band) => ({
    band,
    users: scores.filter((score) => score.band === band).length,
    share: percent(scores.filter((score) => score.band === band).length, scores.length)
  }));

  return {
    distribution,
    highRiskUsers: scores.slice(0, 20).map((score) => ({
      id: score.productUser.id,
      externalId: score.productUser.externalId,
      name: score.productUser.name,
      email: score.productUser.email,
      segment: score.productUser.segment,
      geography: score.productUser.geography,
      device: score.productUser.device,
      channel: score.productUser.acquisitionChannel,
      plan: score.productUser.plan,
      lifetimeValue: Number(score.productUser.lifetimeValue),
      lastSeenAt: score.productUser.lastSeenAt,
      score: Number(score.score.toFixed(3)),
      band: score.band,
      topFactors: score.topFactors
    })),
    modelMetrics
  };
}

export function scoreUser(features) {
  const inactivityDays = Number(features.inactivityDays ?? 0);
  const sessions30d = Number(features.sessions30d ?? 0);
  const featureAdoption = Number(features.featureAdoption ?? 0);
  const failedLogins = Number(features.failedLogins ?? 0);
  const supportTickets = Number(features.supportTickets ?? 0);
  const purchases = Number(features.purchases ?? 0);
  const tenureDays = Number(features.tenureDays ?? 1);

  const linear =
    -1.75 +
    inactivityDays * 0.08 -
    sessions30d * 0.055 -
    featureAdoption * 0.18 +
    failedLogins * 0.22 +
    supportTickets * 0.24 -
    purchases * 0.16 -
    Math.log1p(tenureDays) * 0.08;
  const score = 1 / (1 + Math.exp(-linear));

  const factors = [
    { factor: "Inactivity window", value: inactivityDays, weight: inactivityDays * 0.08 },
    { factor: "Session frequency", value: sessions30d, weight: sessions30d * -0.055 },
    { factor: "Feature adoption", value: featureAdoption, weight: featureAdoption * -0.18 },
    { factor: "Failed logins", value: failedLogins, weight: failedLogins * 0.22 },
    { factor: "Support tickets", value: supportTickets, weight: supportTickets * 0.24 },
    { factor: "Purchase history", value: purchases, weight: purchases * -0.16 }
  ]
    .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
    .slice(0, 4);

  return {
    score: Number(score.toFixed(3)),
    band: score >= 0.7 ? "HIGH" : score >= 0.4 ? "MEDIUM" : "LOW",
    factors
  };
}
