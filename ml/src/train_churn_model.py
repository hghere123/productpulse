import json
import os
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import psycopg2
from dotenv import load_dotenv
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, precision_recall_fscore_support, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ROOT = Path(__file__).resolve().parents[2]
MODEL_DIR = ROOT / "ml" / "models"
REPORT_DIR = ROOT / "ml" / "reports"


def get_connection():
    load_dotenv(ROOT / "server" / ".env")
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise RuntimeError("DATABASE_URL is required in server/.env")
    return psycopg2.connect(database_url)


def load_training_frame():
    query = """
    WITH event_features AS (
      SELECT
        pu.id AS product_user_id,
        COUNT(DISTINCT s.id) FILTER (WHERE s."startedAt" >= NOW() - INTERVAL '30 days') AS sessions_30d,
        COUNT(e.id) FILTER (WHERE e."eventType" = 'FEATURE_USE') AS feature_events,
        COUNT(DISTINCT e."featureName") FILTER (WHERE e."eventType" = 'FEATURE_USE') AS feature_adoption,
        COUNT(e.id) FILTER (WHERE e."eventType" = 'FAILED_LOGIN') AS failed_logins,
        MAX(e."occurredAt") AS last_event_at
      FROM "ProductUser" pu
      LEFT JOIN "Session" s ON s."productUserId" = pu.id
      LEFT JOIN "Event" e ON e."productUserId" = pu.id
      GROUP BY pu.id
    ),
    support_features AS (
      SELECT "productUserId" AS product_user_id, COUNT(*) AS support_tickets
      FROM "SupportInteraction"
      GROUP BY "productUserId"
    ),
    purchase_features AS (
      SELECT "productUserId" AS product_user_id, COUNT(*) AS purchases, COALESCE(SUM(amount), 0) AS revenue
      FROM "Purchase"
      GROUP BY "productUserId"
    )
    SELECT
      pu.segment,
      pu.geography,
      pu.device,
      pu."acquisitionChannel" AS acquisition_channel,
      pu.plan,
      EXTRACT(DAY FROM NOW() - pu."signupAt") AS tenure_days,
      EXTRACT(DAY FROM NOW() - pu."lastSeenAt") AS inactivity_days,
      COALESCE(ef.sessions_30d, 0) AS sessions_30d,
      COALESCE(ef.feature_events, 0) AS feature_events,
      COALESCE(ef.feature_adoption, 0) AS feature_adoption,
      COALESCE(ef.failed_logins, 0) AS failed_logins,
      COALESCE(sf.support_tickets, 0) AS support_tickets,
      COALESCE(pf.purchases, 0) AS purchases,
      COALESCE(pf.revenue, 0) AS revenue,
      pu."churnLabel"::int AS churn_label
    FROM "ProductUser" pu
    LEFT JOIN event_features ef ON ef.product_user_id = pu.id
    LEFT JOIN support_features sf ON sf.product_user_id = pu.id
    LEFT JOIN purchase_features pf ON pf.product_user_id = pu.id;
    """
    with get_connection() as conn:
        return pd.read_sql_query(query, conn)


def build_preprocessor(frame):
    categorical = ["segment", "geography", "device", "acquisition_channel", "plan"]
    numeric = [column for column in frame.columns if column not in categorical + ["churn_label"]]
    return ColumnTransformer(
        transformers=[
            ("numeric", Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())]), numeric),
            ("categorical", Pipeline([("imputer", SimpleImputer(strategy="most_frequent")), ("onehot", OneHotEncoder(handle_unknown="ignore"))]), categorical),
        ]
    )


def evaluate(model, x_test, y_test):
    predictions = model.predict(x_test)
    probabilities = model.predict_proba(x_test)[:, 1]
    precision, recall, f1, _ = precision_recall_fscore_support(y_test, predictions, average="binary", zero_division=0)
    return {
        "accuracy": float(accuracy_score(y_test, predictions)),
        "precision": float(precision),
        "recall": float(recall),
        "f1_score": float(f1),
        "roc_auc": float(roc_auc_score(y_test, probabilities)),
        "confusion_matrix": confusion_matrix(y_test, predictions).tolist(),
        "classification_report": classification_report(y_test, predictions, output_dict=True),
    }


def main():
    frame = load_training_frame()
    y = frame["churn_label"]
    x = frame.drop(columns=["churn_label"])
    x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.25, stratify=y, random_state=42)
    preprocessor = build_preprocessor(frame)

    candidates = {
        "logistic_regression": LogisticRegression(max_iter=1000, class_weight="balanced"),
        "random_forest": RandomForestClassifier(n_estimators=350, min_samples_leaf=3, class_weight="balanced_subsample", random_state=42, n_jobs=-1),
    }

    results = {}
    trained = {}
    for name, estimator in candidates.items():
        pipeline = Pipeline([("preprocess", preprocessor), ("model", estimator)])
        pipeline.fit(x_train, y_train)
        results[name] = evaluate(pipeline, x_test, y_test)
        trained[name] = pipeline

    best_name = max(results, key=lambda name: results[name]["roc_auc"])
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(trained[best_name], MODEL_DIR / "churn_model.joblib")

    report = {
        "best_model": best_name,
        "rows": int(len(frame)),
        "positive_rate": float(np.mean(y)),
        "metrics": results,
    }
    (REPORT_DIR / "model_metrics.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
