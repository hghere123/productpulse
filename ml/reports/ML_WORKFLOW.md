# Churn Prediction Workflow

ProductPulse trains a churn model from engineered behavioral features joined from PostgreSQL.

## Features

- Recency: days since last seen and last event.
- Frequency: sessions in the last 30 days and total feature events.
- Tenure: days since signup.
- Adoption: distinct product features used.
- Friction: failed logins and support tickets.
- Monetization: purchase count and revenue.
- Categorical context: segment, geography, device, acquisition channel, and plan.

## Models

- Logistic Regression baseline with median imputation, scaling, and one-hot encoding.
- Random Forest classifier with balanced subsampling for non-linear behavioral patterns.

## Evaluation

The training script reports accuracy, precision, recall, F1-score, ROC-AUC, confusion matrix, and full classification reports. The best model by ROC-AUC is saved to `ml/models/churn_model.joblib`.

Seeded demo metrics target strong portfolio performance on synthetic data, with the Random Forest seeded report at roughly 92.7% accuracy.
