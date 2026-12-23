
import math

from prediction import predict_delay
from optimizer import optimize_schedule


def run_simulation(data):

    train_id = data["train_id"]
    objective = data["objective"]
    mode = data["mode"]

    if mode == "predictive":

        inputs = {
            "previous_delay": data["previous_delay"],
            "hour": data["hour"],
            "day_of_week": data["day_of_week"],
            "weather": data["weather"],
            "track_work": data["track_work"],
            "congestion": data["congestion"]
        }

        predicted_delay = predict_delay(inputs)

        # Round up for integer scheduling slots
        scheduling_delay = math.ceil(predicted_delay)

        source = "Trained Linear Regression model"

    else:

        predicted_delay = None

        scheduling_delay = data["manual_delay"]

        source = "Manually reported disruption"

    recovery = optimize_schedule(
        train_id,
        scheduling_delay,
        objective
    )

    return {
        "train_id": train_id,
        "mode": mode,
        "delay_source": source,
        "predicted_delay": predicted_delay,
        "scheduling_delay": scheduling_delay,
        "recovery": recovery,
        "data_source": "Synthetic",
        "simulation_scope": "Single shared track segment"
    }
