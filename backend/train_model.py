
import os

os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"
os.environ["NUMEXPR_NUM_THREADS"] = "1"

import csv
import json
import random
import math
from pathlib import Path

print("Starting RailSync AI training...", flush=True)

import numpy as np

print("NumPy loaded successfully", flush=True)

BASE = Path(__file__).resolve().parent
DATASET = BASE.parent / "dataset" / "historical_delays.csv"

MODELS = BASE / "models"
MODELS.mkdir(exist_ok=True)

features = [
    "previous_delay",
    "hour",
    "day_of_week",
    "weather",
    "track_work",
    "congestion"
]

records = []

with open(DATASET, newline="") as file:
    reader = csv.DictReader(file)

    for row in reader:
        inputs = [
            float(row[f]) for f in features
        ]

        target = float(row["next_station_delay"])

        records.append((inputs, target))

print("Total records:", len(records), flush=True)

# Randomly divide the dataset
random.seed(42)
random.shuffle(records)

split = int(len(records) * 0.8)

training = records[:split]
testing = records[split:]

X_train = np.array([r[0] for r in training])
y_train = np.array([r[1] for r in training])

X_test = np.array([r[0] for r in testing])
y_test = np.array([r[1] for r in testing])

print("Training records:", len(training))
print("Testing records:", len(testing))

# Add an intercept column
X_train = np.column_stack([
    np.ones(len(X_train)),
    X_train
])

X_test = np.column_stack([
    np.ones(len(X_test)),
    X_test
])

print("Training Linear Regression...", flush=True)

# Learn regression coefficients from data
coefficients = np.linalg.lstsq(
    X_train,
    y_train,
    rcond=None
)[0]

print("Training completed", flush=True)

# Evaluate the trained model
predictions = np.maximum(
    0,
    X_test @ coefficients
)

errors = y_test - predictions

mae = float(np.mean(np.abs(errors)))

rmse = float(
    np.sqrt(np.mean(errors ** 2))
)

ss_res = float(np.sum(errors ** 2))

ss_tot = float(
    np.sum((y_test - np.mean(y_test)) ** 2)
)

r2 = 1 - ss_res / ss_tot if ss_tot else 0

# Save the trained model
model = {
    "model_name": "Linear Regression",
    "features": features,
    "intercept": float(coefficients[0]),
    "coefficients": [
        float(c) for c in coefficients[1:]
    ],
    "data_source": "Synthetic"
}

with open(MODELS / "delay_model.json", "w") as file:
    json.dump(model, file, indent=4)

metrics = {
    "selected_model": "Linear Regression",
    "total_records": len(records),
    "training_records": len(training),
    "testing_records": len(testing),
    "mae": round(mae, 3),
    "rmse": round(rmse, 3),
    "r2": round(r2, 4),
    "data_source": "Synthetic"
}

with open(MODELS / "metrics.json", "w") as file:
    json.dump(metrics, file, indent=4)

# Test a sample prediction
sample = [1, 15, 9, 1, 1, 0, 3]

prediction = max(
    0,
    float(np.dot(sample, coefficients))
)

print("\n--------------------------------")
print("MODEL TRAINING COMPLETED")
print("--------------------------------")
print("Model: Linear Regression")
print("MAE:", round(mae, 3), "minutes")
print("RMSE:", round(rmse, 3), "minutes")
print("R2 Score:", round(r2, 4))
print("Sample predicted delay:",
      round(prediction, 2), "minutes")
print("Model saved successfully")
print("--------------------------------")
