
from itertools import permutations

# Fictional trains sharing one simulated track
TRAINS = [
    {
        "id": "RS101",
        "name": "Express A",
        "scheduled": 0,
        "duration": 10,
        "priority": 3,
        "passengers": 1200
    },
    {
        "id": "RS102",
        "name": "Superfast B",
        "scheduled": 12,
        "duration": 10,
        "priority": 4,
        "passengers": 1000
    },
    {
        "id": "RS103",
        "name": "Passenger C",
        "scheduled": 24,
        "duration": 10,
        "priority": 2,
        "passengers": 800
    },
    {
        "id": "RS104",
        "name": "Express D",
        "scheduled": 36,
        "duration": 10,
        "priority": 3,
        "passengers": 1100
    },
    {
        "id": "RS105",
        "name": "Freight E",
        "scheduled": 48,
        "duration": 10,
        "priority": 1,
        "passengers": 0
    }
]

HEADWAY = 2


def simulate_schedule(order, delayed_train, delay):

    track_available = 0
    previous_train = None
    schedule = []

    for train in order:

        scheduled = train["scheduled"]

        primary_delay = (
            delay
            if train["id"] == delayed_train
            else 0
        )

        ready_time = scheduled + primary_delay

        actual_start = max(
            ready_time,
            track_available
        )

        actual_end = (
            actual_start + train["duration"]
        )

        secondary_delay = (
            actual_start - ready_time
        )

        total_delay = (
            actual_start - scheduled
        )

        schedule.append({
            "train_id": train["id"],
            "train_name": train["name"],
            "scheduled_start": scheduled,
            "actual_start": actual_start,
            "actual_end": actual_end,
            "primary_delay": primary_delay,
            "secondary_delay": secondary_delay,
            "total_delay": total_delay,
            "priority": train["priority"],
            "passengers": train["passengers"],
            "blocked_by": (
                previous_train
                if secondary_delay > 0
                else None
            )
        })

        track_available = actual_end + HEADWAY
        previous_train = train["id"]

    return schedule


def calculate_metrics(schedule):

    return {
        "total_delay": sum(
            t["total_delay"] for t in schedule
        ),

        "secondary_delay": sum(
            t["secondary_delay"] for t in schedule
        ),

        "affected_trains": sum(
            t["total_delay"] > 0
            for t in schedule
        ),

        "passenger_minutes_lost": sum(
            t["total_delay"] * t["passengers"]
            for t in schedule
        ),

        "priority_weighted_delay": sum(
            t["total_delay"] * t["priority"]
            for t in schedule
        )
    }


def validate_schedule(schedule):

    ordered = sorted(
        schedule,
        key=lambda t: t["actual_start"]
    )

    for first, second in zip(
        ordered, ordered[1:]
    ):

        if (
            second["actual_start"]
            < first["actual_end"] + HEADWAY
        ):
            return False

    return True


def optimize_schedule(
    delayed_train,
    delay,
    objective="total_delay"
):

    if delayed_train not in [
        t["id"] for t in TRAINS
    ]:
        raise ValueError("Unknown train ID")

    if delay < 0:
        raise ValueError("Invalid delay")

    allowed_objectives = [
        "total_delay",
        "passenger_minutes_lost",
        "priority_weighted_delay"
    ]

    if objective not in allowed_objectives:
        raise ValueError("Invalid objective")

    original = simulate_schedule(
        TRAINS,
        delayed_train,
        delay
    )

    original_metrics = calculate_metrics(
        original
    )

    best_schedule = original
    best_metrics = original_metrics

    evaluated = 0

    for order in permutations(TRAINS):

        candidate = simulate_schedule(
            order,
            delayed_train,
            delay
        )

        evaluated += 1

        if not validate_schedule(candidate):
            continue

        metrics = calculate_metrics(candidate)

        candidate_score = (
            metrics[objective],
            metrics["total_delay"]
        )

        best_score = (
            best_metrics[objective],
            best_metrics["total_delay"]
        )

        if candidate_score < best_score:

            best_schedule = candidate
            best_metrics = metrics

    delay_saved = (
        original_metrics["total_delay"]
        - best_metrics["total_delay"]
    )

    original_delay = original_metrics[
        "total_delay"
    ]

    improvement = (
        delay_saved / original_delay * 100
        if original_delay > 0
        else 0
    )

    return {
        "delayed_train": delayed_train,
        "input_delay": delay,
        "objective": objective,

        "original_schedule": original,
        "optimized_schedule": best_schedule,

        "before": original_metrics,
        "after": best_metrics,

        "delay_saved": delay_saved,

        "delay_reduction_percentage": round(
            improvement, 2
        ),

        "passenger_minutes_saved": (
            original_metrics[
                "passenger_minutes_lost"
            ]
            - best_metrics[
                "passenger_minutes_lost"
            ]
        ),

        "recommended_sequence": [
            t["train_id"]
            for t in best_schedule
        ],

        "track_conflict_free": validate_schedule(
            best_schedule
        ),

        "schedules_evaluated": evaluated,

        "mode": "Single-track simulation"
    }
