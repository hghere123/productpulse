# ProductPulse Architecture

ProductPulse uses a modular analytics architecture with clear separation between ingestion, storage, analytics aggregation, machine learning, and presentation.

## Runtime Flow

```mermaid
sequenceDiagram
  participant UI as React Dashboard
  participant API as Express API
  participant DB as PostgreSQL
  participant ML as Python ML Pipeline

  UI->>API: Login with JWT credentials
  UI->>API: Request KPIs, cohorts, funnels, churn scores
  API->>DB: Query events, sessions, purchases, risk scores
  DB-->>API: Analytics data
  API-->>UI: Dashboard JSON
  ML->>DB: Read engineered training dataset
  ML->>ML: Train Logistic Regression and Random Forest
  ML->>ML: Save joblib model and metrics report
```

## Backend Modules

- `routes/authRoutes.js`: JWT authentication and role-aware user registration.
- `routes/eventRoutes.js`: event ingestion for product behavior.
- `routes/analyticsRoutes.js`: KPI, time-series, funnel, cohort, experiment, churn, and prediction APIs.
- `routes/exportRoutes.js`: CSV exports for stakeholder workflows.
- `services/analyticsService.js`: aggregation logic for KPIs, funnels, cohorts, and experiments.
- `services/churnService.js`: risk distribution, high-risk user table, and live scoring.
- `services/statisticsService.js`: two-proportion z-test for A/B experiments.

## Database Design

Core tables:

- `User`: application users with Admin, Analyst, and Viewer roles.
- `ProductUser`: end customers whose behavior is analyzed.
- `Session` and `Event`: event-driven tracking foundation.
- `Purchase`, `FeatureUsage`, and `SupportInteraction`: monetization, adoption, and friction signals.
- `Experiment` and `ExperimentAssignment`: A/B testing analysis.
- `ChurnRiskScore` and `ModelMetric`: model outputs and evaluation governance.

## ML Design

The Python pipeline builds a supervised training frame from PostgreSQL and trains:

- Logistic Regression baseline.
- Random Forest classifier as the best-performing non-linear model.

The saved model can be reused by future API work, while seeded risk scores keep the dashboard immediately useful in local demos.
