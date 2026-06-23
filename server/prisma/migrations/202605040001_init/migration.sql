-- Initial schema for ProductPulse Analytics.

CREATE TYPE "Role" AS ENUM ('ADMIN', 'ANALYST', 'VIEWER');
CREATE TYPE "EventType" AS ENUM ('LANDING_VIEW', 'SIGNUP', 'LOGIN', 'ONBOARDING_COMPLETE', 'FEATURE_USE', 'CLICK', 'PURCHASE', 'SUBSCRIPTION_STARTED', 'SUBSCRIPTION_CANCELLED', 'SUPPORT_TICKET', 'FAILED_LOGIN');
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'CANCELLED', 'TRIALING', 'PAST_DUE');
CREATE TYPE "RiskBand" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

CREATE TABLE "User" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "role" "Role" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "ProductUser" (
  "id" SERIAL PRIMARY KEY,
  "externalId" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "segment" TEXT NOT NULL,
  "geography" TEXT NOT NULL,
  "device" TEXT NOT NULL,
  "acquisitionChannel" TEXT NOT NULL,
  "plan" TEXT NOT NULL,
  "signupAt" TIMESTAMP(3) NOT NULL,
  "lastSeenAt" TIMESTAMP(3) NOT NULL,
  "churnedAt" TIMESTAMP(3),
  "churnLabel" BOOLEAN NOT NULL DEFAULT false,
  "lifetimeValue" DECIMAL(12,2) NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Session" (
  "id" SERIAL PRIMARY KEY,
  "productUserId" INTEGER NOT NULL REFERENCES "ProductUser"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "startedAt" TIMESTAMP(3) NOT NULL,
  "endedAt" TIMESTAMP(3) NOT NULL,
  "durationSeconds" INTEGER NOT NULL,
  "device" TEXT NOT NULL,
  "geography" TEXT NOT NULL
);

CREATE TABLE "Event" (
  "id" SERIAL PRIMARY KEY,
  "productUserId" INTEGER NOT NULL REFERENCES "ProductUser"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "sessionId" INTEGER REFERENCES "Session"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "eventType" "EventType" NOT NULL,
  "featureName" TEXT,
  "occurredAt" TIMESTAMP(3) NOT NULL,
  "revenue" DECIMAL(12,2),
  "device" TEXT NOT NULL,
  "geography" TEXT NOT NULL,
  "acquisitionChannel" TEXT NOT NULL,
  "metadata" JSONB
);

CREATE TABLE "Purchase" (
  "id" SERIAL PRIMARY KEY,
  "productUserId" INTEGER NOT NULL REFERENCES "ProductUser"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "amount" DECIMAL(12,2) NOT NULL,
  "plan" TEXT NOT NULL,
  "status" "SubscriptionStatus" NOT NULL,
  "purchasedAt" TIMESTAMP(3) NOT NULL,
  "cancelledAt" TIMESTAMP(3)
);

CREATE TABLE "FeatureUsage" (
  "id" SERIAL PRIMARY KEY,
  "productUserId" INTEGER NOT NULL REFERENCES "ProductUser"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "featureName" TEXT NOT NULL,
  "usageCount" INTEGER NOT NULL,
  "lastUsedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "SupportInteraction" (
  "id" SERIAL PRIMARY KEY,
  "productUserId" INTEGER NOT NULL REFERENCES "ProductUser"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "category" TEXT NOT NULL,
  "priority" TEXT NOT NULL,
  "sentiment" TEXT NOT NULL,
  "resolved" BOOLEAN NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Experiment" (
  "id" SERIAL PRIMARY KEY,
  "key" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "hypothesis" TEXT NOT NULL,
  "primaryMetric" TEXT NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL,
  "endedAt" TIMESTAMP(3)
);

CREATE TABLE "ExperimentAssignment" (
  "id" SERIAL PRIMARY KEY,
  "experimentId" INTEGER NOT NULL REFERENCES "Experiment"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "productUserId" INTEGER NOT NULL REFERENCES "ProductUser"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "variant" TEXT NOT NULL,
  "assignedAt" TIMESTAMP(3) NOT NULL,
  "converted" BOOLEAN NOT NULL,
  "retained" BOOLEAN NOT NULL,
  "engagementScore" DOUBLE PRECISION NOT NULL
);

CREATE TABLE "ChurnRiskScore" (
  "id" SERIAL PRIMARY KEY,
  "productUserId" INTEGER NOT NULL REFERENCES "ProductUser"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "score" DOUBLE PRECISION NOT NULL,
  "band" "RiskBand" NOT NULL,
  "topFactors" JSONB NOT NULL,
  "modelVersion" TEXT NOT NULL,
  "scoredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "ModelMetric" (
  "id" SERIAL PRIMARY KEY,
  "modelName" TEXT NOT NULL,
  "accuracy" DOUBLE PRECISION NOT NULL,
  "precision" DOUBLE PRECISION NOT NULL,
  "recall" DOUBLE PRECISION NOT NULL,
  "f1Score" DOUBLE PRECISION NOT NULL,
  "rocAuc" DOUBLE PRECISION NOT NULL,
  "confusionMatrix" JSONB NOT NULL,
  "report" JSONB NOT NULL,
  "trainedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "User_role_idx" ON "User"("role");
CREATE INDEX "ProductUser_signupAt_idx" ON "ProductUser"("signupAt");
CREATE INDEX "ProductUser_segment_geography_device_acquisitionChannel_idx" ON "ProductUser"("segment", "geography", "device", "acquisitionChannel");
CREATE INDEX "ProductUser_churnLabel_lastSeenAt_idx" ON "ProductUser"("churnLabel", "lastSeenAt");
CREATE INDEX "Session_startedAt_idx" ON "Session"("startedAt");
CREATE INDEX "Session_productUserId_startedAt_idx" ON "Session"("productUserId", "startedAt");
CREATE INDEX "Event_occurredAt_idx" ON "Event"("occurredAt");
CREATE INDEX "Event_eventType_occurredAt_idx" ON "Event"("eventType", "occurredAt");
CREATE INDEX "Event_productUserId_occurredAt_idx" ON "Event"("productUserId", "occurredAt");
CREATE INDEX "Event_featureName_idx" ON "Event"("featureName");
CREATE INDEX "Purchase_purchasedAt_idx" ON "Purchase"("purchasedAt");
CREATE INDEX "Purchase_status_idx" ON "Purchase"("status");
CREATE UNIQUE INDEX "FeatureUsage_productUserId_featureName_key" ON "FeatureUsage"("productUserId", "featureName");
CREATE INDEX "FeatureUsage_featureName_usageCount_idx" ON "FeatureUsage"("featureName", "usageCount");
CREATE INDEX "SupportInteraction_createdAt_idx" ON "SupportInteraction"("createdAt");
CREATE INDEX "SupportInteraction_priority_sentiment_idx" ON "SupportInteraction"("priority", "sentiment");
CREATE INDEX "Experiment_startedAt_idx" ON "Experiment"("startedAt");
CREATE UNIQUE INDEX "ExperimentAssignment_experimentId_productUserId_key" ON "ExperimentAssignment"("experimentId", "productUserId");
CREATE INDEX "ExperimentAssignment_variant_converted_idx" ON "ExperimentAssignment"("variant", "converted");
CREATE INDEX "ChurnRiskScore_score_idx" ON "ChurnRiskScore"("score");
CREATE INDEX "ChurnRiskScore_band_idx" ON "ChurnRiskScore"("band");
CREATE INDEX "ChurnRiskScore_productUserId_scoredAt_idx" ON "ChurnRiskScore"("productUserId", "scoredAt");
CREATE INDEX "ModelMetric_modelName_trainedAt_idx" ON "ModelMetric"("modelName", "trainedAt");
