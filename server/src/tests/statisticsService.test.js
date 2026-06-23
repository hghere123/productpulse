import assert from "node:assert/strict";
import test from "node:test";
import { scoreUser } from "../services/churnService.js";
import { twoProportionZTest } from "../services/statisticsService.js";

test("twoProportionZTest detects a strong conversion lift", () => {
  const result = twoProportionZTest(120, 500, 165, 500);

  assert.equal(result.significant, true);
  assert.ok(result.pValue < 0.05);
  assert.ok(result.zScore > 0);
});

test("scoreUser returns higher risk for inactive low-adoption users", () => {
  const healthy = scoreUser({
    inactivityDays: 2,
    sessions30d: 18,
    featureAdoption: 6,
    failedLogins: 0,
    supportTickets: 0,
    purchases: 3,
    tenureDays: 220
  });
  const risky = scoreUser({
    inactivityDays: 42,
    sessions30d: 1,
    featureAdoption: 1,
    failedLogins: 4,
    supportTickets: 5,
    purchases: 0,
    tenureDays: 40
  });

  assert.ok(risky.score > healthy.score);
  assert.equal(risky.band, "HIGH");
});
