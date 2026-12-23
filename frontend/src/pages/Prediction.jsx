
import { useState, useEffect } from "react";
import {
  BrainCircuit,
  Clock,
  CloudRain,
  AlertTriangle,
  Activity,
  Database
} from "lucide-react";

import {
  predictDelay,
  getModelMetrics
} from "../services/api";

const initialForm = {
  previous_delay: 15,
  hour: 9,
  day_of_week: 1,
  weather: 1,
  track_work: 0,
  congestion: 3
};

export default function Prediction() {

  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [metricsError, setMetricsError] = useState("");

  useEffect(() => {

    getModelMetrics()
      .then(response => setMetrics(response.data))
      .catch(() => setMetricsError(
        "Model metrics unavailable"
      ));

  }, []);

  const update = (event) => {

    setForm(previous => ({
      ...previous,
      [event.target.name]: Number(event.target.value)
    }));

    setResult(null);
  };

  const handlePredict = async (event) => {

    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {

      const response = await predictDelay(form);

      setResult(response.data);

    } catch (err) {

      setError(
        err.response?.status === 422
          ? "Please check your input values."
          : "Prediction failed. Check your backend."
      );

    } finally {

      setLoading(false);

    }
  };

  const inputStyle =
    "w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mt-2 text-white outline-none focus:border-cyan-400";

  const riskColor =
    result?.risk_level === "High"
      ? "text-red-400"
      : result?.risk_level === "Moderate"
      ? "text-yellow-400"
      : "text-green-400";

  return (

    <div className="space-y-6">

      {/* Heading */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex items-center gap-3">

          <BrainCircuit
            size={32}
            className="text-cyan-400"
          />

          <div>
            <h2 className="text-2xl font-bold">
              AI Delay Prediction
            </h2>

            <p className="text-slate-400 text-sm">
              Next-station railway delay forecasting
            </p>
          </div>

        </div>

      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Input Form */}

        <form
          onSubmit={handlePredict}
          className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5"
        >

          <h3 className="text-xl font-semibold">
            Operational Parameters
          </h3>

          <fieldset disabled={loading} className="space-y-5">

            <label className="block text-slate-300 text-sm">

              Previous Station Delay (minutes)

              <input
                type="number"
                name="previous_delay"
                min="0"
                max="60"
                step="0.1"
                required
                value={form.previous_delay}
                onChange={update}
                className={inputStyle}
              />

            </label>

            <label className="block text-slate-300 text-sm">

              Time of Day

              <select
                name="hour"
                value={form.hour}
                onChange={update}
                className={inputStyle}
              >

                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {String(i).padStart(2, "0")}:00
                  </option>
                ))}

              </select>

            </label>

            <label className="block text-slate-300 text-sm">

              Day of the Week

              <select
                name="day_of_week"
                value={form.day_of_week}
                onChange={update}
                className={inputStyle}
              >

                {[
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                  "Sunday"
                ].map((day, i) => (
                  <option key={day} value={i}>
                    {day}
                  </option>
                ))}

              </select>

            </label>

            <label className="block text-slate-300 text-sm">

              Weather Condition

              <select
                name="weather"
                value={form.weather}
                onChange={update}
                className={inputStyle}
              >
                <option value={0}>Clear</option>
                <option value={1}>Rain</option>
                <option value={2}>Fog</option>
              </select>

            </label>

            <label className="block text-slate-300 text-sm">

              Track Maintenance

              <select
                name="track_work"
                value={form.track_work}
                onChange={update}
                className={inputStyle}
              >
                <option value={0}>No</option>
                <option value={1}>Yes</option>
              </select>

            </label>

            <label className="block text-slate-300 text-sm">

              Track Congestion: {form.congestion} / 7

              <input
                type="range"
                name="congestion"
                min="0"
                max="7"
                value={form.congestion}
                onChange={update}
                className="w-full mt-3 accent-cyan-400"
              />

            </label>

          </fieldset>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 rounded-lg p-4 font-semibold cursor-pointer"
          >

            {loading
              ? "Analyzing Train Delay..."
              : "Predict Train Delay"}

          </button>

          {error && (
            <p className="text-red-400 text-sm">
              {error}
            </p>
          )}

        </form>

        {/* Prediction Results */}

        <div className="space-y-6">

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

            <h3 className="text-xl font-semibold mb-6">
              Prediction Results
            </h3>

            {result ? (

              <div className="space-y-6">

                <div className="bg-slate-800 rounded-xl p-6 text-center">

                  <Clock
                    size={35}
                    className="text-cyan-400 mx-auto mb-3"
                  />

                  <p className="text-slate-400">
                    Predicted Next-Station Delay
                  </p>

                  <h2 className="text-5xl font-bold text-cyan-400 mt-3">
                    {result.predicted_delay} min
                  </h2>

                </div>

                <div className="bg-slate-800 rounded-xl p-5">

                  <div className="flex items-center gap-3">

                    <AlertTriangle className={riskColor} />

                    <p className="text-slate-400">
                      Delay Risk Level
                    </p>

                  </div>

                  <h3 className={`text-3xl font-bold mt-3 ${riskColor}`}>
                    {result.risk_level}
                  </h3>

                </div>

                <div className="bg-slate-800 rounded-xl p-5">

                  <p className="text-slate-400 text-sm">
                    Change from Previous Delay
                  </p>

                  <h3 className="text-2xl font-bold mt-2">

                    {(result.predicted_delay -
                      result.inputs.previous_delay).toFixed(1)}

                    {" minutes"}

                  </h3>

                </div>

                <div className="border-t border-slate-700 pt-4">

                  <p className="text-slate-400 text-sm">
                    Model: {result.model}
                  </p>

                  <p className="text-slate-400 text-sm mt-2">
                    Data source: {result.data_source}
                  </p>

                </div>

              </div>

            ) : (

              <div className="text-center py-16">

                <Activity
                  size={50}
                  className="text-slate-600 mx-auto mb-4"
                />

                <p className="text-slate-400">
                  Enter operational parameters and
                  click Predict Train Delay.
                </p>

              </div>

            )}

          </div>

          {/* Model Performance */}

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

            <div className="flex items-center gap-3 mb-5">

              <Database className="text-cyan-400" />

              <h3 className="text-xl font-semibold">
                Model Performance
              </h3>

            </div>

            {metrics ? (

              <div className="grid grid-cols-2 gap-4">

                {[
                  {
                    label: "Dataset Records",
                    value: metrics.total_records
                  },
                  {
                    label: "R² Score",
                    value: metrics.r2
                  },
                  {
                    label: "MAE",
                    value: `${metrics.mae} min`
                  },
                  {
                    label: "RMSE",
                    value: `${metrics.rmse} min`
                  }
                ].map(item => (

                  <div
                    key={item.label}
                    className="bg-slate-800 rounded-lg p-4"
                  >

                    <p className="text-slate-400 text-xs">
                      {item.label}
                    </p>

                    <h4 className="text-xl font-bold text-green-400 mt-2">
                      {item.value}
                    </h4>

                  </div>

                ))}

              </div>

            ) : (

              <p className="text-slate-400">
                {metricsError || "Loading model metrics..."}
              </p>

            )}

            <p className="text-xs text-slate-500 mt-4">
              Evaluated on synthetic railway data.
            </p>

          </div>

        </div>

      </div>

      <div className="bg-cyan-950/30 border border-cyan-900 rounded-xl p-5 flex gap-3">

        <CloudRain className="text-cyan-400 shrink-0" />

        <p className="text-slate-300 text-sm">

          Predictions consider previous station delays,
          weather, time of day, weekday, maintenance
          and track congestion. Accident prediction
          is excluded from this model.

        </p>

      </div>

    </div>

  );
}
