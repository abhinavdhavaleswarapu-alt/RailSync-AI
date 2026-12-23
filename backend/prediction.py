
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent

MODEL_PATH = BASE / "models" / "delay_model.json"

METRICS_PATH = BASE / "models" / "metrics.json"

with open(MODEL_PATH) as file:
    model = json.load(file)


def predict_delay(data):

    prediction = model["intercept"]

    for feature, coefficient in zip(
        model["features"],
        model["coefficients"]
    ):

        prediction += (
            float(data[feature]) * coefficient
        )

    return round(max(0, prediction), 2)


def get_model_metrics():

    with open(METRICS_PATH) as file:
        return json.load(file)
