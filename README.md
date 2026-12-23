
# RailSync AI

### Intelligent Railway Scheduling and Delay Prediction System

Hackathon Problem Statement: PS6

## Overview

RailSync AI is an intelligent railway decision-support
prototype that combines machine learning, cascading delay
analysis and schedule optimization to improve railway
operational efficiency.

The prototype focuses on the Visakhapatnam–Vijayawada
railway corridor, representing nine stations and five
simulated trains.

## Problem Statement

A delay in one train can affect multiple other trains
sharing railway infrastructure. Conventional scheduling
approaches may struggle to adapt to changing operational
conditions.

RailSync AI aims to predict delays in advance, analyze
their cascading impact and recommend alternative schedules.

## Key Features

- Railway Control Dashboard
- Railway Network Visualization
- Machine Learning-Based Delay Prediction
- Intelligent Train Scheduling
- Cascading Delay Analysis
- Integrated Disruption Simulation
- Passenger Information Centre
- Performance Analytics
- One-Click Windows Application Launcher

## Technology Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- Axios
- Recharts
- Lucide React

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic

### Machine Learning

- NumPy
- Linear Regression
- Synthetic railway dataset
- JSON-based trained model storage

### Scheduling Optimization

- Python itertools
- Permutation-based optimization
- Track occupancy validation
- Passenger-centric optimization
- Priority-weighted scheduling

## System Architecture

```mermaid
flowchart TD
    A[React Control Centre] --> B[FastAPI Backend]
    B --> C[ML Prediction Engine]
    B --> D[Scheduling Engine]
    E[Synthetic Dataset] --> F[Model Training]
    F --> C
    C --> G[Disruption Simulation]
    G --> D
    D --> H[Cascading Delay Analysis]
    H --> I[Recovery Recommendations]
    I --> A
```

## Machine Learning Model

The Linear Regression model was trained using
5,000 synthetic railway delay records.

Input features:

1. Previous station delay
2. Time of day
3. Day of the week
4. Weather conditions
5. Track maintenance
6. Track congestion

The model predicts the expected delay at the next station.

### Model Performance

| Metric | Result |
|---|---:|
| Total dataset records | 5,000 |
| Training records | 4,000 |
| Testing records | 1,000 |
| Mean Absolute Error | 2.714 minutes |
| Root Mean Square Error | 3.392 minutes |
| R² Score | 0.9585 |

These results were obtained using synthetic testing data.
R² represents explained variation, not classification accuracy.

## Intelligent Scheduling

The scheduling engine evaluates all 120 possible
sequences of five trains sharing a simulated track segment.

Supported optimization objectives:

- Minimum total train delay
- Minimum passenger impact
- Priority-weighted delay reduction

### Scheduling Benchmark

Scenario: RS101 with a 25-minute primary delay.

| Metric | Before | After |
|---|---:|---:|
| Total accumulated delay | 125 min | 60 min |
| Cascading delay | 100 min | 35 min |
| Affected trains | 5 | 3 |
| Passenger-minutes lost | 102,500 | 56,400 |

- Total delay reduction: 52%
- Cascading delay reduction: 65%
- Train-minutes saved: 65
- Passenger-minutes saved: 46,100

## Integrated Disruption Lab

The Disruption Lab automatically connects the trained
machine learning model with the scheduling engine.

Workflow:

Operational Conditions
→ Delay Prediction
→ Cascading Impact Analysis
→ Schedule Optimization
→ Recovery Recommendation

Supported scenarios:

- Normal operating conditions
- Rain
- Fog
- Track maintenance
- Manually reported disruptions

### Integrated Simulation Result

| Metric | Result |
|---|---:|
| Predicted delay | 23.9 minutes |
| Scheduling delay | 24 minutes |
| Original accumulated delay | 120 minutes |
| Optimized accumulated delay | 60 minutes |
| Delay reduction | 50% |
| Passenger-minutes saved | 46,800 |

## Project Structure

```text
RailSync-AI/
├── backend/
│   ├── main.py
│   ├── prediction.py
│   ├── optimizer.py
│   ├── simulation.py
│   ├── generate_data.py
│   ├── train_model.py
│   └── models/
├── dataset/
│   └── historical_delays.csv
├── frontend/
│   ├── src/
│   └── package.json
├── .gitignore
├── README.md
└── Start_RailSync.bat
```

## Installation and Setup

Prerequisites:

- Python
- Node.js and npm
- Git

Clone the repository:

```bash
git clone https://github.com/abhinavdhavaleswarapu-alt/RailSync-AI.git
cd RailSync-AI
```

### Backend Setup (Windows CMD)

```cmd
cd backend
python -m venv venv
venv\Scripts\activate.bat
python -m pip install fastapi uvicorn pydantic numpy
python -m uvicorn main:app --host 127.0.0.1 --port 8001
```

### Frontend Setup

Open a separate terminal in the project folder.

```cmd
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

### Application URLs

- Frontend: http://localhost:5173
- Backend: http://127.0.0.1:8001
- API Documentation: http://127.0.0.1:8001/docs

### One-Click Launch

After installing the dependencies and stopping any existing
servers, Windows users can double-click Start_RailSync.bat
to launch both servers automatically.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | / | Backend status |
| GET | /api/trains | Train information |
| GET | /api/stations | Station information |
| GET | /api/dashboard | Dashboard statistics |
| POST | /api/predict | Delay prediction |
| GET | /api/model-metrics | ML performance |
| POST | /api/optimize | Schedule optimization |
| POST | /api/simulate | Integrated recovery simulation |

## Future Scope

- Integration with authorized real-time railway data
- Multi-track and multi-station optimization
- Advanced machine learning models
- Dynamic passenger notifications
- Persistent simulation history
- Cloud deployment
- Railway controller decision-support integration

## Limitations

This project is a hackathon prototype using synthetic
data and fictional trains.

The scheduling engine currently models one shared
track segment. Performance improvements are simulation
results, not verified real-world railway improvements.

The system does not predict accidents or control actual
railway infrastructure. Operational recommendations
require appropriate human review and validation.

## Conclusion

RailSync AI demonstrates how predictive analytics and
intelligent scheduling can be combined into a unified
railway decision-support platform.
