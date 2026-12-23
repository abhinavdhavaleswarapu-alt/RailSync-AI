
import csv
import random
from pathlib import Path

random.seed(42)

BASE = Path(__file__).resolve().parent
DATASET = BASE.parent / "dataset"

DATASET.mkdir(exist_ok=True)

file_path = DATASET / "historical_delays.csv"

columns = [
    "previous_delay",
    "hour",
    "day_of_week",
    "weather",
    "track_work",
    "congestion",
    "next_station_delay"
]

with open(file_path, "w", newline="") as file:

    writer = csv.writer(file)
    writer.writerow(columns)

    for i in range(5000):

        previous_delay = random.randint(0, 60)

        hour = random.randint(0, 23)

        day_of_week = random.randint(0, 6)

        # 0 = Clear, 1 = Rain, 2 = Fog
        weather = random.choices(
            [0, 1, 2],
            weights=[65, 25, 10]
        )[0]

        track_work = random.choices(
            [0, 1],
            weights=[90, 10]
        )[0]

        congestion = random.randint(0, 7)

        rush_hour = (
            7 <= hour <= 10
            or 17 <= hour <= 21
        )

        weather_delay = {
            0: 0,
            1: 5,
            2: 10
        }[weather]

        next_station_delay = (
            previous_delay * 0.85
            + weather_delay
            + track_work * 8
            + congestion * 1.8
            + (3 if rush_hour else 0)
            + (2 if day_of_week >= 5 else 0)
            + random.gauss(0, 3)
        )

        next_station_delay = round(
            max(0, next_station_delay), 1
        )

        writer.writerow([
            previous_delay,
            hour,
            day_of_week,
            weather,
            track_work,
            congestion,
            next_station_delay
        ])

print("--------------------------------")
print("RailSync AI Dataset Generated")
print("--------------------------------")
print("Total records: 5000")
print("Input features: 6")
print("Target: Next station delay")
print("Data source: Synthetic")
print("Saved at:", file_path)
print("--------------------------------")
