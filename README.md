<img width="1911" height="971" alt="image" src="https://github.com/user-attachments/assets/34cbe64b-2ca0-42e5-a425-5c883403291c" />
# ProductPulse Analytics

ProductPulse Analytics is a full-stack product analytics and churn prediction platform built as a portfolio-grade SaaS analytics project. It tracks user behavior, monitors product KPIs, analyzes conversion funnels and retention cohorts, evaluates A/B tests, and predicts churn risk using machine learning.

The project is designed to demonstrate practical full-stack engineering, analytics thinking, database modeling, API design, and applied machine learning in one deployable application.

## Highlights

- Event-driven product analytics pipeline with synthetic product usage data.

- Funnel analysis for landing page to subscription conversion.
- Cohort retention heatmap by signup month.

- Churn prediction workflow using Logistic Regression and Random Forest models.
- High-risk customer table with churn scores and contributing factors.
- Role-based authentication for Admin, Analyst, and Viewer users.
- CSV export for KPI summaries.
- No Docker required. The project uses local PostgreSQL, Node.js, and Python virtual environments.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Recharts, lucide-react |
| Backend | Node.js, Express.js, Prisma ORM |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| Machine Learning | Python, pandas, numpy, scikit-learn, joblib |
| Testing | Node test runner |
| Deployment | Vercel frontend, Render backend, Neon/Supabase PostgreSQL |

## Project Structure

```text
.
|-- client/                         React frontend dashboard
|   |-- src/
|   |   |-- components/              Reusable dashboard components
|   |   |-- context/                 Auth context
|   |   |-- lib/                     API helper functions
|   |   `-- pages/                   Login and dashboard pages
|   |-- tailwind.config.js
|   `-- vite.config.js
|
|-- server/                         Express backend API
|   |-- prisma/
|   |   |-- schema.prisma            Database schema
|   |   |-- seed.js                  Synthetic demo data generator
|   |   `-- migrations/              SQL migrations
|   |-- src/
|   |   |-- routes/                  API routes
|   |   |-- services/                Analytics, churn, filters, statistics
|   |   |-- middleware/              Auth, validation, error handling
|   |   |-- validators/              Zod request validation schemas
|   |   `-- tests/                   Unit tests
|
|-- ml/                             Python ML pipeline
|   |-- src/train_churn_model.py     Churn model training script
|   |-- reports/ML_WORKFLOW.md       ML workflow explanation
|   `-- models/                     Saved model output location
|
|-- docs/                           API docs and dashboard mock layout
|-- sql/                            SQL schema reference
|-- requirements.txt                Python dependencies
|-- package.json                    Root workspace scripts
`-- README.md
```

## Architecture

```mermaid
flowchart LR
  UI["React Dashboard"] --> API["Express API"]
  API --> DB["PostgreSQL"]
  Ingest["Event Ingestion"] --> API
  DB --> Analytics["Analytics Services"]
  DB --> ML["Python ML Pipeline"]
  ML --> Model["joblib Churn Model"]
  Analytics --> API
  Model --> API
  API --> UI
```

## Core Features

### Product Analytics

The platform stores customer activity as events and sessions. Events include signups, logins, landing page views, feature usage, clicks, purchases, subscription starts, subscription cancellations, support tickets, and failed logins.

Main analytics entities:

- `ProductUser`
- `Session`
- `Event`
- `Purchase`
- `FeatureUsage`
- `SupportInteraction`

### KPI Dashboard

The dashboard includes:

- Daily active users
- Weekly active users
- Monthly active users
- Retention rate
- Churn rate
- Average session duration
- Conversion rate
- Revenue
- ARPU
- Top-performing features

### Funnel Analysis

The conversion funnel tracks:

```text
Landing page -> Signup -> Onboarding complete -> First key action -> Subscription
```

Each step reports user count and conversion from the previous step.

### Cohort Analysis

The cohort heatmap groups users by signup month and shows monthly retention over time. This helps identify whether newer cohorts are retaining better or worse than older cohorts.

### A/B Testing

The experiment module compares two variants:

- Variant A
- Variant B

It reports:

- Conversion rate
- Retention rate
- Engagement score
- Conversion lift
- Z-score
- P-value
- Significance summary

### Churn Prediction

The churn workflow uses engineered behavioral features:

- Inactivity window
- Session frequency
- User tenure
- Feature adoption
- Failed login count
- Support ticket count
- Purchase count
- Revenue
- Segment
- Geography
- Device
- Acquisition channel
- Plan

Models included:

- Logistic Regression baseline
- Random Forest classifier

The ML training script saves the best model to:

```text
ml/models/churn_model.joblib
```

## Database

The application uses PostgreSQL.

Default local database:

```text
productpulse_analytics
```

Default connection string:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/productpulse_analytics?schema=public
```

Main tables:

- `User`
- `ProductUser`
- `Session`
- `Event`
- `Purchase`
- `FeatureUsage`
- `SupportInteraction`
- `Experiment`
- `ExperimentAssignment`
- `ChurnRiskScore`
- `ModelMetric`

The schema is defined in:

```text
server/prisma/schema.prisma
```

## Synthetic Demo Data

The project does not require an external dataset. It generates realistic synthetic data using:

```text
server/prisma/seed.js
```

The seed script creates:

- Application users for Admin, Analyst, and Viewer roles
- Product users
- Sessions
- Product events
- Purchases
- Feature usage records
- Support interactions
- Experiment assignments
- Churn labels
- Churn risk scores
- Model evaluation metrics

Run the seed script with:

```powershell
npm run seed
```

## Prerequisites

Install these before running locally:

- Node.js 20+
- npm 10+
- Python 3.11+
- PostgreSQL 16+

No Docker is required.

## Local Setup

### 1. Clone the Repository

```powershell
git clone https://github.com/hghere123/Product-Analysis.git
cd Product-Analysis
```

### 2. Install JavaScript Dependencies

```powershell
npm install
```

### 3. Create PostgreSQL Database

If `createdb` is available in your terminal:

```powershell
createdb productpulse_analytics
```

On Windows, if PostgreSQL is installed but `createdb` is not on PATH, use the full path:

```powershell
$env:PGPASSWORD="postgres"
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres -h localhost -p 5432 productpulse_analytics
```

Adjust the PostgreSQL version folder if yours is different.

### 4. Configure Environment Variables

Copy the example files:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

`server/.env`:

```env
PORT=4000
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/productpulse_analytics?schema=public
JWT_SECRET=replace-with-a-long-random-string
ML_MODEL_PATH=../ml/models/churn_model.joblib
```

`client/.env`:

```env
VITE_API_URL=http://localhost:4000
```

### 5. Run Database Migration

```powershell
npm run migrate
```

### 6. Seed Demo Data

```powershell
npm run seed
```

### 7. Start the Application

```powershell
npm run dev
```

Open the app:

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend health check: [http://localhost:4000/api/health](http://localhost:4000/api/health)

## Demo Login

All demo users use:

```text
password123
```

Demo accounts:

| Role | Email |
| --- | --- |
| Admin | `admin@productpulse.demo` |
| Analyst | `analyst@productpulse.demo` |
| Viewer | `viewer@productpulse.demo` |

## Available Scripts

Run from the project root.

```powershell
npm install
npm run dev
npm run build
npm test
npm run migrate
npm run seed
```

Script details:

| Command | Description |
| --- | --- |
| `npm run dev` | Starts backend and frontend together |
| `npm run build` | Builds the React frontend |
| `npm test` | Runs backend unit tests |
| `npm run migrate` | Applies Prisma migrations locally |
| `npm run seed` | Generates demo analytics data |

## Machine Learning Setup

Create a Python virtual environment:

```powershell
python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
```

Install Python dependencies:

```powershell
pip install -r requirements.txt
```

Train the churn model:

```powershell
python ml/src/train_churn_model.py
```

Training outputs:

```text
ml/models/churn_model.joblib
ml/reports/model_metrics.json
```

The ML workflow is documented in:

```text
ml/reports/ML_WORKFLOW.md
```

## API Overview

Base URL locally:

```text
http://localhost:4000
```

Authentication:

```text
Authorization: Bearer <token>
```

Important endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Login and receive JWT token |
| `GET` | `/api/auth/me` | Get current user |
| `POST` | `/api/events/ingest` | Add product event |
| `GET` | `/api/meta/filters` | Get filter values |
| `GET` | `/api/analytics/kpis` | KPI summary |
| `GET` | `/api/analytics/timeseries` | KPI time series |
| `GET` | `/api/analytics/funnel` | Conversion funnel |
| `GET` | `/api/analytics/cohorts` | Cohort retention |
| `GET` | `/api/analytics/experiments` | A/B test analysis |
| `GET` | `/api/analytics/churn` | Churn overview and high-risk users |
| `POST` | `/api/analytics/churn/predict` | Predict churn risk from input features |
| `GET` | `/api/export/kpis.csv` | Export KPI summary as CSV |

Full API details:

```text
docs/API.md
```

## Example API Request

Login:

```powershell
$body = @{
  email = "admin@productpulse.demo"
  password = "password123"
} | ConvertTo-Json

$login = Invoke-RestMethod -Uri http://localhost:4000/api/auth/login -Method Post -ContentType "application/json" -Body $body
$token = $login.token
```

Get KPIs:

```powershell
Invoke-RestMethod `
  -Uri "http://localhost:4000/api/analytics/kpis" `
  -Headers @{ Authorization = "Bearer $token" }
```

## Deployment Guide

Recommended deployment:

- Frontend: Vercel
- Backend: Render
- Database: Neon PostgreSQL or Supabase PostgreSQL

### 1. Deploy PostgreSQL

Create a PostgreSQL database on Neon or Supabase.

Copy the hosted connection string:

```env
postgresql://user:password@host/dbname?sslmode=require
```

### 2. Deploy Backend on Render

Create a Render Web Service from your GitHub repository.

Render settings:

```text
Root Directory: server
Build Command: npm install && npx prisma generate && npx prisma migrate deploy
Start Command: npm start
```

Backend environment variables:

```env
DATABASE_URL=your_hosted_postgres_connection_string
JWT_SECRET=your-long-random-secret
CLIENT_URL=https://your-frontend-url.vercel.app
PORT=10000
ML_MODEL_PATH=../ml/models/churn_model.joblib
```

Seed hosted data once:

```powershell
cd server
npx prisma db seed
```

### 3. Deploy Frontend on Vercel

Create a Vercel project from the same GitHub repository.

Vercel settings:

```text
Root Directory: client
Build Command: npm run build
Output Directory: dist
```

Frontend environment variable:

```env
VITE_API_URL=https://your-render-backend-url.onrender.com
```

After Vercel gives you the frontend URL, update `CLIENT_URL` in Render and redeploy the backend.

## GitHub Notes

The following files should not be committed:

```text
server/.env
client/.env
node_modules/
client/dist/
*.log
.venv/
ml/models/*.joblib
ml/reports/model_metrics.json
```

These are already covered by `.gitignore`.

## Testing

Run backend unit tests:

```powershell
npm test
```

Current test coverage includes:

- A/B test significance calculation
- Churn scoring behavior

## Troubleshooting

### Prisma generate fails with EPERM on Windows

This usually happens when a running Node process is holding Prisma's query engine file.

Stop dev servers and retry:

```powershell
Get-CimInstance Win32_Process -Filter "name = 'node.exe'" |
  Where-Object { $_.CommandLine -like "*New project*" } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

npm run prisma:generate --workspace server
```

### Database connection fails

Check:

- PostgreSQL service is running.
- The database `productpulse_analytics` exists.
- `DATABASE_URL` in `server/.env` has the correct username, password, host, port, and database name.

### Frontend cannot reach backend

Check:

- Backend is running on `http://localhost:4000`.
- `client/.env` has `VITE_API_URL=http://localhost:4000`.
- `server/.env` has `CLIENT_URL=http://localhost:5173`.

## Resume Description

Developed ProductPulse Analytics, a full-stack product analytics and churn prediction platform using React, Tailwind CSS, Express, PostgreSQL, Prisma, and Python ML. Built dashboards for DAU, WAU, MAU, retention, churn, revenue, conversion funnels, cohort analysis, A/B testing, and high-risk customer monitoring.

Implemented a churn prediction pipeline using Logistic Regression and Random Forest models with engineered behavioral features such as recency, frequency, tenure, feature adoption, support tickets, failed logins, and purchase history, achieving strong performance on realistic synthetic product usage data.

## Future Improvements

- Add background jobs for scheduled KPI emails.
- Add downloadable PDF reports.
- Add SHAP-based model explanations.
- Add forecasting for churn and retention trends.
- Add a dedicated admin panel for managing users and experiments.


<img width="1911" height="901" alt="image" src="https://github.com/user-attachments/assets/308cf257-2bac-4141-8636-58a2bef2b11a" />

