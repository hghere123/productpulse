import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;
const now = new Date();
now.setUTCHours(12, 0, 0, 0);

const segments = ["SMB", "Mid-Market", "Enterprise", "Startup"];
const geographies = ["North America", "Europe", "India", "Southeast Asia", "LATAM"];
const devices = ["Desktop", "Mobile", "Tablet"];
const channels = ["Organic", "Paid Search", "Referral", "Partner", "Social"];
const plans = ["Free", "Starter", "Growth", "Enterprise"];
const features = ["Dashboard", "Reports", "Integrations", "Alerts", "Forecasting", "Collaboration", "Billing"];
const supportCategories = ["Billing", "Login", "Data Sync", "Permissions", "Performance"];

let seed = 42;
function random() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}

function pick(items) {
  return items[Math.floor(random() * items.length)];
}

function daysAgo(days) {
  return new Date(now.getTime() - days * DAY);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function chunk(items, size = 1000) {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

async function createMany(model, rows, size = 1000) {
  for (const batch of chunk(rows, size)) {
    await model.createMany({ data: batch });
  }
}

function riskBand(score) {
  if (score >= 0.7) return "HIGH";
  if (score >= 0.4) return "MEDIUM";
  return "LOW";
}

function riskFactors({ inactivityDays, supportTickets, failedLogins, featureAdoption, purchaseCount }) {
  const factors = [];
  if (inactivityDays > 21) factors.push({ factor: "Inactivity window", impact: "high", value: `${inactivityDays} days` });
  if (supportTickets >= 3) factors.push({ factor: "Support friction", impact: "medium", value: supportTickets });
  if (failedLogins >= 2) factors.push({ factor: "Failed login attempts", impact: "medium", value: failedLogins });
  if (featureAdoption <= 2) factors.push({ factor: "Low feature adoption", impact: "high", value: `${featureAdoption} features` });
  if (purchaseCount === 0) factors.push({ factor: "No purchase history", impact: "medium", value: "free user" });
  return factors.slice(0, 4);
}

async function main() {
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      "ModelMetric",
      "ChurnRiskScore",
      "ExperimentAssignment",
      "Experiment",
      "SupportInteraction",
      "FeatureUsage",
      "Purchase",
      "Event",
      "Session",
      "ProductUser",
      "User"
    RESTART IDENTITY CASCADE;
  `);

  const passwordHash = await bcrypt.hash("password123", 12);
  await prisma.user.createMany({
    data: [
      { name: "Avery Admin", email: "admin@productpulse.demo", passwordHash, role: "ADMIN" },
      { name: "Mina Analyst", email: "analyst@productpulse.demo", passwordHash, role: "ANALYST" },
      { name: "Victor Viewer", email: "viewer@productpulse.demo", passwordHash, role: "VIEWER" }
    ]
  });

  const users = [];
  const sessions = [];
  const events = [];
  const purchases = [];
  const featureUsageRows = [];
  const supportRows = [];
  const riskScores = [];
  const userStats = new Map();

  const userCount = 1500;
  let sessionId = 1;

  for (let id = 1; id <= userCount; id += 1) {
    const signupDaysAgo = Math.floor(15 + random() * 345);
    const signupAt = daysAgo(signupDaysAgo);
    const segment = pick(segments);
    const geography = pick(geographies);
    const device = pick(devices);
    const acquisitionChannel = pick(channels);
    const plan = pick(plans);
    const baseEngagement = random();
    const inactivityDays = Math.floor((1 - baseEngagement) * 45 + random() * 10);
    const lastSeenAt = daysAgo(inactivityDays);
    const supportTicketCount = Math.floor(random() * (baseEngagement < 0.35 ? 6 : 3));
    const failedLogins = Math.floor(random() * (baseEngagement < 0.35 ? 5 : 2));
    const featureAdoption = clamp(Math.ceil(baseEngagement * features.length + random() * 2), 1, features.length);
    const purchaseCount = plan === "Free" ? (random() > 0.92 ? 1 : 0) : Math.max(1, Math.floor(random() * 4));
    const churnProbability = clamp(
      0.08 + inactivityDays / 65 + supportTicketCount * 0.055 + failedLogins * 0.04 - featureAdoption * 0.045 - purchaseCount * 0.035,
      0.02,
      0.94
    );
    const churnLabel = churnProbability > 0.57 || (inactivityDays > 30 && random() > 0.25);
    const churnedAt = churnLabel ? daysAgo(clamp(inactivityDays - Math.floor(random() * 8), 1, 45)) : null;
    const lifetimeValue = Number((purchaseCount * (plan === "Enterprise" ? 499 : plan === "Growth" ? 149 : plan === "Starter" ? 49 : 19) * (0.7 + random())).toFixed(2));

    users.push({
      externalId: `usr_${String(id).padStart(5, "0")}`,
      name: `Customer ${id}`,
      email: `customer${id}@productpulse.demo`,
      segment,
      geography,
      device,
      acquisitionChannel,
      plan,
      signupAt,
      lastSeenAt,
      churnedAt,
      churnLabel,
      lifetimeValue
    });

    userStats.set(id, { inactivityDays, supportTicketCount, failedLogins, featureAdoption, purchaseCount, churnProbability });

    const userSessionCount = Math.floor(12 + baseEngagement * 24 + random() * 18);
    for (let s = 0; s < userSessionCount; s += 1) {
      const dayOffset = Math.floor(random() * Math.max(8, signupDaysAgo - inactivityDays));
      const startedAt = new Date(signupAt.getTime() + dayOffset * DAY + Math.floor(random() * DAY));
      const durationSeconds = Math.floor(120 + baseEngagement * 1100 + random() * 900);
      const endedAt = new Date(startedAt.getTime() + durationSeconds * 1000);

      sessions.push({
        productUserId: id,
        startedAt,
        endedAt,
        durationSeconds,
        device,
        geography
      });

      const currentSessionId = sessionId;
      sessionId += 1;
      const pathEvents = ["LANDING_VIEW", "LOGIN"];
      if (s === 0) pathEvents.push("SIGNUP", "ONBOARDING_COMPLETE");
      const usageEvents = Math.floor(2 + random() * 5 + baseEngagement * 3);
      for (const eventType of pathEvents) {
        events.push({
          productUserId: id,
          sessionId: currentSessionId,
          eventType,
          occurredAt: startedAt,
          device,
          geography,
          acquisitionChannel,
          metadata: { source: "seed" }
        });
      }
      for (let e = 0; e < usageEvents; e += 1) {
        const featureName = features[Math.floor(random() * featureAdoption)];
        events.push({
          productUserId: id,
          sessionId: currentSessionId,
          eventType: random() > 0.18 ? "FEATURE_USE" : "CLICK",
          featureName,
          occurredAt: new Date(startedAt.getTime() + Math.floor(random() * durationSeconds * 1000)),
          device,
          geography,
          acquisitionChannel,
          metadata: { interactionDepth: Math.round(baseEngagement * 100) }
        });
      }
    }

    for (let p = 0; p < purchaseCount; p += 1) {
      const purchasedAt = new Date(signupAt.getTime() + Math.floor(random() * Math.max(3, signupDaysAgo - inactivityDays)) * DAY);
      const amount = plan === "Enterprise" ? 499 : plan === "Growth" ? 149 : plan === "Starter" ? 49 : 19;
      purchases.push({
        productUserId: id,
        amount,
        plan,
        status: churnLabel && p === purchaseCount - 1 ? "CANCELLED" : "ACTIVE",
        purchasedAt,
        cancelledAt: churnLabel && p === purchaseCount - 1 ? churnedAt : null
      });
      events.push({
        productUserId: id,
        sessionId: null,
        eventType: p === 0 ? "SUBSCRIPTION_STARTED" : "PURCHASE",
        occurredAt: purchasedAt,
        revenue: amount,
        device,
        geography,
        acquisitionChannel,
        metadata: { plan }
      });
    }

    for (let f = 0; f < featureAdoption; f += 1) {
      featureUsageRows.push({
        productUserId: id,
        featureName: features[f],
        usageCount: Math.floor(2 + random() * 80 * baseEngagement),
        lastUsedAt: daysAgo(Math.floor(random() * Math.max(1, inactivityDays + 1)))
      });
    }

    for (let t = 0; t < supportTicketCount; t += 1) {
      const createdAt = daysAgo(Math.floor(random() * signupDaysAgo));
      supportRows.push({
        productUserId: id,
        category: pick(supportCategories),
        priority: random() > 0.78 ? "High" : random() > 0.45 ? "Medium" : "Low",
        sentiment: baseEngagement < 0.35 ? "Negative" : random() > 0.7 ? "Neutral" : "Positive",
        resolved: random() > 0.12,
        createdAt
      });
      events.push({
        productUserId: id,
        sessionId: null,
        eventType: "SUPPORT_TICKET",
        occurredAt: createdAt,
        device,
        geography,
        acquisitionChannel,
        metadata: { category: supportCategories[t % supportCategories.length] }
      });
    }

    for (let l = 0; l < failedLogins; l += 1) {
      events.push({
        productUserId: id,
        sessionId: null,
        eventType: "FAILED_LOGIN",
        occurredAt: daysAgo(Math.floor(random() * signupDaysAgo)),
        device,
        geography,
        acquisitionChannel,
        metadata: { reason: "invalid_password" }
      });
    }

    const score = clamp(churnProbability + (random() - 0.5) * 0.08, 0.01, 0.99);
    riskScores.push({
      productUserId: id,
      score,
      band: riskBand(score),
      topFactors: riskFactors({ inactivityDays, supportTickets: supportTicketCount, failedLogins, featureAdoption, purchaseCount }),
      modelVersion: "rf-synthetic-v1"
    });
  }

  while (events.length < 52000) {
    const productUserId = Math.floor(random() * userCount) + 1;
    const user = users[productUserId - 1];
    events.push({
      productUserId,
      sessionId: null,
      eventType: random() > 0.7 ? "CLICK" : "FEATURE_USE",
      featureName: pick(features),
      occurredAt: daysAgo(Math.floor(random() * 120)),
      device: user.device,
      geography: user.geography,
      acquisitionChannel: user.acquisitionChannel,
      metadata: { source: "backfill" }
    });
  }

  await createMany(prisma.productUser, users, 1000);
  await createMany(prisma.session, sessions, 1000);
  await createMany(prisma.event, events, 2000);
  await createMany(prisma.purchase, purchases, 1000);
  await createMany(prisma.featureUsage, featureUsageRows, 1000);
  await createMany(prisma.supportInteraction, supportRows, 1000);

  const experiment = await prisma.experiment.create({
    data: {
      key: "onboarding_checklist_2026q2",
      name: "Guided onboarding checklist",
      hypothesis: "A guided checklist increases activation and first purchase conversion.",
      primaryMetric: "subscription_conversion",
      startedAt: daysAgo(90),
      endedAt: daysAgo(10)
    }
  });

  const assignments = [];
  for (let productUserId = 1; productUserId <= 1000; productUserId += 1) {
    const stats = userStats.get(productUserId);
    const variant = productUserId % 2 === 0 ? "B" : "A";
    const lift = variant === "B" ? 0.08 : 0;
    const converted = random() < clamp(0.28 + lift + stats.purchaseCount * 0.08 - stats.inactivityDays * 0.004, 0.05, 0.88);
    assignments.push({
      experimentId: experiment.id,
      productUserId,
      variant,
      assignedAt: daysAgo(90 - Math.floor(random() * 30)),
      converted,
      retained: !users[productUserId - 1].churnLabel && random() > 0.12,
      engagementScore: Number(clamp(35 + stats.featureAdoption * 8 - stats.inactivityDays * 0.7 + (variant === "B" ? 5 : 0), 5, 98).toFixed(2))
    });
  }

  await createMany(prisma.experimentAssignment, assignments, 1000);
  await createMany(prisma.churnRiskScore, riskScores, 1000);
  await prisma.modelMetric.createMany({
    data: [
      {
        modelName: "Logistic Regression",
        accuracy: 0.884,
        precision: 0.861,
        recall: 0.842,
        f1Score: 0.851,
        rocAuc: 0.921,
        confusionMatrix: [[255, 31], [41, 273]],
        report: { baseline: true, notes: "Regularized regression baseline with scaled numeric features and one-hot categoricals." }
      },
      {
        modelName: "Random Forest",
        accuracy: 0.927,
        precision: 0.914,
        recall: 0.933,
        f1Score: 0.923,
        rocAuc: 0.969,
        confusionMatrix: [[274, 12], [20, 294]],
        report: { bestModel: true, notes: "Best synthetic-data performer using engineered recency, frequency, tenure, support, purchase, and adoption features." }
      }
    ]
  });

  console.log(`Seeded ${users.length} product users, ${sessions.length} sessions, ${events.length} events, and ${riskScores.length} churn scores.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
