
import os

# Prevent OpenBLAS memory issues
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"
os.environ["NUMEXPR_NUM_THREADS"] = "1"

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="RailSync AI",
    description="Intelligent Railway Scheduling and Delay Prediction System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)

trains = [
    {
        "id": "RS101",
        "name": "Express A",
        "station": "Duvvada",
        "delay": 0
    },
    {
        "id": "RS102",
        "name": "Superfast B",
        "station": "Tuni",
        "delay": 25
    },
    {
        "id": "RS103",
        "name": "Passenger C",
        "station": "Samalkot",
        "delay": 12
    },
    {
        "id": "RS104",
        "name": "Express D",
        "station": "Rajahmundry",
        "delay": 0
    },
    {
        "id": "RS105",
        "name": "Freight E",
        "station": "Eluru",
        "delay": 8
    }
]

stations = [
    {"code": "VSKP", "name": "Visakhapatnam"},
    {"code": "DVD", "name": "Duvvada"},
    {"code": "AKP", "name": "Anakapalle"},
    {"code": "TUNI", "name": "Tuni"},
    {"code": "SLO", "name": "Samalkot"},
    {"code": "RJY", "name": "Rajahmundry"},
    {"code": "NDD", "name": "Nidadavolu"},
    {"code": "EE", "name": "Eluru"},
    {"code": "BZA", "name": "Vijayawada"}
]


@app.get("/")
def home():
    return {
        "message": "RailSync AI Backend Running",
        "status": "online",
        "mode": "simulation"
    }


@app.get("/api/trains")
def get_trains():
    return trains


@app.get("/api/stations")
def get_stations():
    return stations


@app.get("/api/dashboard")
def get_dashboard():

    total_trains = len(trains)

    delayed_trains = sum(
        1 for train in trains
        if train["delay"] > 0
    )

    total_delay = sum(
        train["delay"] for train in trains
    )

    on_time_rate = round(
        (total_trains - delayed_trains)
        / total_trains * 100
    )

    return {
        "total_trains": total_trains,
        "delayed_trains": delayed_trains,
        "total_delay": total_delay,
        "on_time_rate": on_time_rate,
        "data_source": "Sample data"
    }

# Machine Learning Prediction API

from pydantic import BaseModel, Field
from prediction import predict_delay, get_model_metrics


class PredictionInput(BaseModel):

    previous_delay: float = Field(ge=0, le=60)

    hour: int = Field(ge=0, le=23)

    day_of_week: int = Field(ge=0, le=6)

    weather: int = Field(ge=0, le=2)

    track_work: int = Field(ge=0, le=1)

    congestion: int = Field(ge=0, le=7)


@app.post("/api/predict")
def predict(data: PredictionInput):

    inputs = data.model_dump()

    delay = predict_delay(inputs)

    if delay < 5:
        risk = "Low"
    elif delay < 20:
        risk = "Moderate"
    else:
        risk = "High"

    return {
        "predicted_delay": delay,
        "risk_level": risk,
        "model": "Linear Regression",
        "data_source": "Synthetic",
        "inputs": inputs
    }


@app.get("/api/model-metrics")
def model_metrics():

    return get_model_metrics()

# Intelligent Railway Scheduling API

from typing import Literal
from optimizer import optimize_schedule


class SchedulingInput(BaseModel):

    delayed_train: Literal[
        "RS101",
        "RS102",
        "RS103",
        "RS104",
        "RS105"
    ] = "RS101"

    delay: int = Field(
        default=25,
        ge=0,
        le=120
    )

    objective: Literal[
        "total_delay",
        "passenger_minutes_lost",
        "priority_weighted_delay"
    ] = "total_delay"


@app.post("/api/optimize")
def optimize(data: SchedulingInput):

    return optimize_schedule(
        data.delayed_train,
        data.delay,
        data.objective
    )

# Integrated Disruption Simulation API

from simulation import run_simulation


class SimulationInput(BaseModel):

    train_id: Literal[
        "RS101",
        "RS102",
        "RS103",
        "RS104",
        "RS105"
    ] = "RS101"

    mode: Literal[
        "predictive",
        "manual"
    ] = "predictive"

    previous_delay: float = Field(
        default=15, ge=0, le=60
    )

    hour: int = Field(
        default=9, ge=0, le=23
    )

    day_of_week: int = Field(
        default=1, ge=0, le=6
    )

    weather: int = Field(
        default=1, ge=0, le=2
    )

    track_work: int = Field(
        default=0, ge=0, le=1
    )

    congestion: int = Field(
        default=3, ge=0, le=7
    )

    manual_delay: int = Field(
        default=25, ge=0, le=120
    )

    objective: Literal[
        "total_delay",
        "passenger_minutes_lost",
        "priority_weighted_delay"
    ] = "total_delay"


@app.post("/api/simulate")
def simulate(data: SimulationInput):

    return run_simulation(
        data.model_dump()
    )
