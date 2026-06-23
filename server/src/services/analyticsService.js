import { prisma } from "../lib/prisma.js";
import { buildUserFilter, formatDate, monthKey, parseDateRange, percent } from "./filterService.js";
import { twoProportionZTest } from "./statisticsService.js";

function buildPeriodWhere(query, field = "occurredAt") {
  const { startDate, endDate } = parseDateRange(query);
  return {
    [field]: {
      gte: startDate,
      lte: endDate
    }
  };
}

function uniqueCount(rows, key = "productUserId") {
  return new Set(rows.map((row) => row[key])).size;
}

function daysBackFrom(endDate, days) {
  return new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);
}

export async function getKpiSummary(query = {}) {
  const { startDate, endDate } = parseDateRange(query);
  const userWhere = buildUserFilter(query);
  const eventWhere = {
    ...buildPeriodWhere(query),
    productUser: userWhere
  };

  const [events, sessions, purchases, productUsers] = await Promise.all([
    prisma.event.findMany({
      where: eventWhere,
      select: { productUserId: true, eventType: true, featureName: true, occurredAt: true }
    }),
    prisma.session.findMany({
      where: { startedAt: { gte: startDate, lte: endDate }, productUser: userWhere },
      select: { productUserId: true, startedAt: true, durationSeconds: true }
    }),
    prisma.purchase.findMany({
      where: { purchasedAt: { gte: startDate, lte: endDate }, productUser: userWhere },
      select: { productUserId: true, amount: true, status: true, purchasedAt: true }
    }),
    prisma.productUser.findMany({
      where: { ...userWhere, signupAt: { lte: endDate } },
      select: { id: true, signupAt: true, lastSeenAt: true, churnLabel: true, churnedAt: true }
    })
  ]);

  const dau = uniqueCount(events.filter((event) => event.occurredAt >= daysBackFrom(endDate, 1)));
  const wau = uniqueCount(events.filter((event) => event.occurredAt >= daysBackFrom(endDate, 7)));
  const mau = uniqueCount(events.filter((event) => event.occurredAt >= daysBackFrom(endDate, 30)));
  const existingUsers = productUsers.filter((user) => user.signupAt < startDate);
  const retainedUsers = existingUsers.filter((user) => user.lastSeenAt >= startDate);
  const churnedUsers = productUsers.filter((user) => user.churnedAt && user.churnedAt >= startDate && user.churnedAt <= endDate);
  const signupUsers = events.filter((event) => event.eventType === "SIGNUP");
  const convertedUsers = new Set(purchases.map((purchase) => purchase.productUserId));
  const totalRevenue = purchases.reduce((sum, purchase) => sum + Number(purchase.amount), 0);
  const activePaidUsers = new Set(purchases.filter((purchase) => purchase.status === "ACTIVE").map((purchase) => purchase.productUserId));
  const featureCounts = new Map();

  for (const event of events) {
    if (event.eventType === "FEATURE_USE" && event.featureName) {
      featureCounts.set(event.featureName, (featureCounts.get(event.featureName) ?? 0) + 1);
    }
  }

  return {
    range: { startDate, endDate },
    cards: {
      dau,
      wau,
      mau,
      retentionRate: percent(retainedUsers.length, existingUsers.length),
      churnRate: percent(churnedUsers.length, productUsers.length),
      averageSessionMinutes: Number((sessions.reduce((sum, session) => sum + session.durationSeconds, 0) / Math.max(1, sessions.length) / 60).toFixed(1)),
      conversionRate: percent(convertedUsers.size, uniqueCount(signupUsers)),
      revenue: Number(totalRevenue.toFixed(2)),
      arpu: Number((totalRevenue / Math.max(1, activePaidUsers.size)).toFixed(2))
    },
    topFeatures: [...featureCounts.entries()]
      .map(([featureName, usageCount]) => ({ featureName, usageCount }))
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 7)
  };
}

export async function getTimeSeries(query = {}) {
  const userWhere = buildUserFilter(query);
  const { startDate, endDate } = parseDateRange(query);
  const [events, sessions, purchases] = await Promise.all([
    prisma.event.findMany({
      where: { occurredAt: { gte: startDate, lte: endDate }, productUser: userWhere },
      select: { productUserId: true, eventType: true, occurredAt: true }
    }),
    prisma.session.findMany({
      where: { startedAt: { gte: startDate, lte: endDate }, productUser: userWhere },
      select: { durationSeconds: true, startedAt: true }
    }),
    prisma.purchase.findMany({
      where: { purchasedAt: { gte: startDate, lte: endDate }, productUser: userWhere },
      select: { amount: true, purchasedAt: true }
    })
  ]);

  const byDay = new Map();
  const ensure = (date) => {
    const key = formatDate(date);
    if (!byDay.has(key)) {
      byDay.set(key, { date: key, activeUsers: new Set(), events: 0, revenue: 0, avgSessionMinutes: 0, sessionCount: 0 });
    }
    return byDay.get(key);
  };

  for (const event of events) {
    const day = ensure(event.occurredAt);
    day.activeUsers.add(event.productUserId);
    day.events += 1;
  }

  for (const purchase of purchases) {
    ensure(purchase.purchasedAt).revenue += Number(purchase.amount);
  }

  for (const session of sessions) {
    const day = ensure(session.startedAt);
    day.avgSessionMinutes += session.durationSeconds / 60;
    day.sessionCount += 1;
  }

  return [...byDay.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({
      date: day.date,
      activeUsers: day.activeUsers.size,
      events: day.events,
      revenue: Number(day.revenue.toFixed(2)),
      avgSessionMinutes: Number((day.avgSessionMinutes / Math.max(1, day.sessionCount)).toFixed(1))
    }));
}

export async function getFunnel(query = {}) {
  const userWhere = buildUserFilter(query);
  const events = await prisma.event.findMany({
    where: { ...buildPeriodWhere(query), productUser: userWhere },
    select: { productUserId: true, eventType: true }
  });

  const steps = [
    { key: "LANDING_VIEW", label: "Landing page" },
    { key: "SIGNUP", label: "Signup" },
    { key: "ONBOARDING_COMPLETE", label: "Onboarding complete" },
    { key: "FEATURE_USE", label: "First key action" },
    { key: "SUBSCRIPTION_STARTED", label: "Subscription" }
  ];

  let previous = null;
  return steps.map((step) => {
    const users = new Set(events.filter((event) => event.eventType === step.key).map((event) => event.productUserId));
    const count = users.size;
    const conversionFromPrevious = previous === null ? 100 : percent(count, previous);
    previous = count;
    return { ...step, users: count, conversionFromPrevious };
  });
}

export async function getCohorts(query = {}) {
  const userWhere = buildUserFilter(query);
  const users = await prisma.productUser.findMany({
    where: userWhere,
    select: {
      id: true,
      signupAt: true,
      sessions: { select: { startedAt: true } }
    }
  });

  const cohorts = new Map();

  for (const user of users) {
    const cohort = monthKey(user.signupAt);
    if (!cohorts.has(cohort)) {
      cohorts.set(cohort, { cohort, users: 0, retainedByMonth: new Map() });
    }

    const row = cohorts.get(cohort);
    row.users += 1;

    for (const session of user.sessions) {
      const offset = (session.startedAt.getUTCFullYear() - user.signupAt.getUTCFullYear()) * 12 + session.startedAt.getUTCMonth() - user.signupAt.getUTCMonth();
      if (offset >= 0 && offset <= 11) {
        if (!row.retainedByMonth.has(offset)) row.retainedByMonth.set(offset, new Set());
        row.retainedByMonth.get(offset).add(user.id);
      }
    }
  }

  return [...cohorts.values()]
    .sort((a, b) => a.cohort.localeCompare(b.cohort))
    .slice(-12)
    .map((row) => ({
      cohort: row.cohort,
      users: row.users,
      retention: Array.from({ length: 12 }, (_value, month) => ({
        month,
        rate: percent(row.retainedByMonth.get(month)?.size ?? 0, row.users)
      }))
    }));
}

export async function getExperimentAnalysis() {
  const experiment = await prisma.experiment.findFirst({
    orderBy: { startedAt: "desc" },
    include: { assignments: true }
  });

  if (!experiment) return null;

  const variants = ["A", "B"].map((variant) => {
    const assignments = experiment.assignments.filter((assignment) => assignment.variant === variant);
    const conversions = assignments.filter((assignment) => assignment.converted).length;
    const retained = assignments.filter((assignment) => assignment.retained).length;
    const engagement = assignments.reduce((sum, assignment) => sum + assignment.engagementScore, 0) / Math.max(1, assignments.length);

    return {
      variant,
      users: assignments.length,
      conversions,
      conversionRate: percent(conversions, assignments.length),
      retentionRate: percent(retained, assignments.length),
      engagementScore: Number(engagement.toFixed(1))
    };
  });

  const test = twoProportionZTest(variants[0].conversions, variants[0].users, variants[1].conversions, variants[1].users);
  const lift = Number((variants[1].conversionRate - variants[0].conversionRate).toFixed(2));

  return {
    id: experiment.id,
    key: experiment.key,
    name: experiment.name,
    hypothesis: experiment.hypothesis,
    primaryMetric: experiment.primaryMetric,
    variants,
    lift,
    significance: test,
    summary: test.significant
      ? `Variant B is statistically significant with ${lift} percentage points lift.`
      : `Variant B shows ${lift} percentage points lift, but the result is not yet statistically significant.`
  };
}
