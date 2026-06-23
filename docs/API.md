# API Documentation

All protected routes require `Authorization: Bearer <token>`.

## Auth

`POST /api/auth/login`

```json
{
  "email": "admin@productpulse.demo",
  "password": "password123"
}
```

`GET /api/auth/me`

Returns the signed-in user.

## Event Ingestion

`POST /api/events/ingest`

Roles: Admin, Analyst

```json
{
  "externalId": "usr_00042",
  "eventType": "FEATURE_USE",
  "featureName": "Forecasting",
  "occurredAt": "2026-05-20T10:00:00.000Z",
  "device": "Desktop",
  "geography": "North America",
  "acquisitionChannel": "Organic",
  "metadata": {
    "surface": "dashboard"
  }
}
```

## Analytics

All analytics endpoints accept optional filters:

```text
startDate=2026-02-20&endDate=2026-05-20&segment=Enterprise&geography=India&device=Desktop&channel=Organic
```

Endpoints:

- `GET /api/analytics/kpis`
- `GET /api/analytics/timeseries`
- `GET /api/analytics/funnel`
- `GET /api/analytics/cohorts`
- `GET /api/analytics/churn`

## Experiments

`GET /api/analytics/experiments`

Roles: Admin, Analyst

Returns variant conversion rates, retention rates, engagement scores, lift, z-score, p-value, and result summary.

## Churn Prediction

`POST /api/analytics/churn/predict`

Roles: Admin, Analyst

```json
{
  "inactivityDays": 31,
  "sessions30d": 2,
  "featureAdoption": 1,
  "failedLogins": 3,
  "supportTickets": 4,
  "purchases": 0,
  "tenureDays": 75
}
```

Returns a risk score, band, and contributing factors.

## Export

`GET /api/export/kpis.csv`

Roles: Admin, Analyst

Returns a CSV file with the current KPI summary.
