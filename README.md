# ProductPulse Analytics

ProductPulse is a full-stack product analytics and churn prediction platform built for a serious portfolio or resume project. It tracks product behavior, monitors KPIs, analyzes funnels and cohorts, evaluates A/B tests, and scores churn risk with a Python ML pipeline.

## Stack

- Frontend: React, Vite, Tailwind CSS, Recharts, lucide-react
- Backend: Node.js, Express, Prisma, PostgreSQL
- Analytics and ML: Python, pandas, numpy, scikit-learn, joblib
- Auth: JWT with Admin, Analyst, and Viewer roles
- Setup: local PostgreSQL and Python virtual environment, no Docker

## Project Structure

```text
.
|-- client/                  React dashboard
|-- server/                  Express API and Prisma schema
|-- ml/                      Python churn training pipeline and reports
|-- sql/                     SQL schema entrypoint
|-- docs/                    API docs, architecture notes, mock layouts
|-- requirements.txt         Python dependencies
`-- package.json             Workspace scripts
```

## Architecture

```mermaid
flowchart LR
  A["React dashboard"] --> B["Express API"]
  B --> C["PostgreSQL"]
  D["Event ingestion"] --> B
  C --> E["Analytics services"]
  C --> F["Python ML training"]
  F --> G["joblib churn model"]
  E --> A
  G --> B
```

## Features

- Event-driven tracking for signups, logins, clicks, purchases, feature usage, session duration, failed logins, and support interactions.
- KPI dashboard with DAU, WAU, MAU, retention, churn, average session time, conversion, revenue, ARPU, and top features.
- Conversion funnel from landing page to subscription.
- Signup cohort retention heatmap.
- A/B testing analysis with conversion, retention, engagement, lift, z-score, and p-value.
- Churn prediction pipeline with Logistic Regression baseline and Random Forest classifier.
- High-risk users table with churn scores and contributing factors.
- CSV export for KPI summaries.

## Local Setup

Prerequisites:

- Node.js 20+
- npm 10+
- Python 3.11+
- PostgreSQL 16+ running locally

Create a local database:

```powershell
createdb productpulse_analytics
```

Copy environment files:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Update `server/.env` if your PostgreSQL username or password differs:

```env
PORT=4000
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/productpulse_analytics?schema=public
JWT_SECRET=replace-with-a-long-random-string
ML_MODEL_PATH=../ml/models/churn_model.joblib
```

Install JavaScript dependencies:

```powershell
npm install
```

Create tables and seed demo data:

```powershell
npm run migrate
npm run seed
```

Start the full stack:

```powershell
npm run dev
```

Open:

- Frontend: [http://localhost:5173](http://localhost:5173)
- API health: [http://localhost:4000/api/health](http://localhost:4000/api/health)

## Demo Credentials

All demo users use password `password123`.

- Admin: `admin@productpulse.demo`
- Analyst: `analyst@productpulse.demo`
- Viewer: `viewer@productpulse.demo`

## ML Workflow

Create and activate a Python virtual environment:

```powershell
python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
```

Train the churn model after seeding Postgres:

```powershell
python ml/src/train_churn_model.py
```

Outputs:

- `ml/models/churn_model.joblib`
- `ml/reports/model_metrics.json`
- `ml/reports/ML_WORKFLOW.md`

## Key API Endpoints

- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/events/ingest`
- `GET /api/analytics/kpis`
- `GET /api/analytics/timeseries`
- `GET /api/analytics/funnel`
- `GET /api/analytics/cohorts`
- `GET /api/analytics/experiments`
- `GET /api/analytics/churn`
- `POST /api/analytics/churn/predict`
- `GET /api/export/kpis.csv`

Full API notes live in [docs/API.md](docs/API.md).

## Resume Positioning

- Developed an end-to-end analytics platform for product performance tracking and user behavior analysis across 52,000+ seeded events.
- Implemented Logistic Regression and Random Forest churn models with engineered recency, frequency, tenure, adoption, friction, and monetization features.
- Designed interactive dashboards for KPIs, conversion funnels, cohort retention, A/B testing, model evaluation, and churn-risk operations.
- Built role-based analytics APIs with event ingestion, CSV export, and stakeholder-ready business summaries.

## Engineering Notes

- Prisma schema and SQL migration are in `server/prisma`.
- Synthetic data is deterministic and realistic enough for repeatable demos.
- Unit tests cover significance testing and churn scoring logic.
- No Docker files are required or included.
