
import { useState } from "react";

import {
  FlaskConical,
  BrainCircuit,
  TrainFront,
  ArrowRight,
  Clock,
  Users,
  ShieldCheck,
  AlertTriangle
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

import { runSimulation } from "../services/api";

const initialForm = {
  train_id: "RS101",
  mode: "predictive",
  previous_delay: 15,
  hour: 9,
  day_of_week: 1,
  weather: 1,
  track_work: 0,
  congestion: 3,
  manual_delay: 25,
  objective: "total_delay"
};

const inputStyle =
  "w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mt-2 text-white";

const panel =
  "bg-slate-900 border border-slate-800 rounded-xl p-6";

const presets = {
  normal: {
    mode: "predictive",
    previous_delay: 0,
    hour: 14,
    weather: 0,
    track_work: 0,
    congestion: 0
  },

  rain: {
    mode: "predictive",
    previous_delay: 15,
    hour: 9,
    weather: 1,
    track_work: 0,
    congestion: 3
  },

  fog: {
    mode: "predictive",
    previous_delay: 20,
    hour: 7,
    weather: 2,
    track_work: 0,
    congestion: 5
  },

  maintenance: {
    mode: "predictive",
    previous_delay: 10,
    hour: 10,
    weather: 0,
    track_work: 1,
    congestion: 6
  },

  emergency: {
    mode: "manual",
    manual_delay: 45
  }
};

export default function Simulator() {

  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(event) {

    const { name, value } = event.target;

    const textFields = [
      "train_id",
      "mode",
      "objective"
    ];

    setForm(previous => ({
      ...previous,
      [name]: textFields.includes(name)
        ? value
        : Number(value)
    }));

    setResult(null);
  }

  function applyPreset(name) {

    setForm(previous => ({
      ...previous,
      ...presets[name]
    }));

    setResult(null);
    setError("");
  }

  async function handleSimulation(event) {

    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {

      const response = await runSimulation(form);

      setResult(response.data);

    } catch (err) {

      setError(
        err.response?.status === 422
          ? "Check your input parameters."
          : "Simulation failed. Check the backend."
      );

    } finally {

      setLoading(false);

    }
  }

  const recovery = result?.recovery;

  const chartData = recovery ? [
    {
      name: "Total Delay",
      Before: recovery.before.total_delay,
      After: recovery.after.total_delay
    },
    {
      name: "Cascading Delay",
      Before: recovery.before.secondary_delay,
      After: recovery.after.secondary_delay
    }
  ] : [];

  return (

    <div className="space-y-6">

      <div className={panel}>

        <div className="flex items-center gap-4">

          <FlaskConical
            size={36}
            className="text-cyan-400"
          />

          <div>

            <h2 className="text-2xl font-bold">
              Railway Disruption Lab
            </h2>

            <p className="text-slate-400 mt-2">
              Predict, simulate and optimize railway recovery
            </p>

          </div>

        </div>

      </div>

      {/* Scenario presets */}

      <div className={panel}>

        <h3 className="text-xl font-semibold mb-5">
          Quick Disruption Scenarios
        </h3>

        <div className="flex flex-wrap gap-3">

          {[
            ["normal", "Normal Conditions"],
            ["rain", "Heavy Rain"],
            ["fog", "Dense Fog"],
            ["maintenance", "Track Maintenance"],
            ["emergency", "Reported Emergency"]
          ].map(([key, label]) => (

            <button
              key={key}
              disabled={loading}
              onClick={() => applyPreset(key)}
              className="bg-slate-800 hover:bg-cyan-900 border border-slate-700 rounded-lg px-4 py-3 cursor-pointer"
            >
              {label}
            </button>

          ))}

        </div>

      </div>

      {/* Simulation inputs */}

      <form
        onSubmit={handleSimulation}
        className={panel}
      >

        <h3 className="text-xl font-semibold mb-6">
          Configure Simulation
        </h3>

        <fieldset
          disabled={loading}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >

          <label>

            Select Train

            <select
              name="train_id"
              value={form.train_id}
              onChange={update}
              className={inputStyle}
            >

              {[
                "RS101",
                "RS102",
                "RS103",
                "RS104",
                "RS105"
              ].map(id => (

                <option key={id} value={id}>
                  {id}
                </option>

              ))}

            </select>

          </label>

          <label>

            Simulation Mode

            <select
              name="mode"
              value={form.mode}
              onChange={update}
              className={inputStyle}
            >

              <option value="predictive">
                AI Predictive Simulation
              </option>

              <option value="manual">
                Manual Disruption
              </option>

            </select>

          </label>

          <label>

            Optimization Strategy

            <select
              name="objective"
              value={form.objective}
              onChange={update}
              className={inputStyle}
            >

              <option value="total_delay">
                Minimum Total Delay
              </option>

              <option value="passenger_minutes_lost">
                Minimum Passenger Impact
              </option>

              <option value="priority_weighted_delay">
                Priority-Based Scheduling
              </option>

            </select>

          </label>

          {form.mode === "predictive" ? (

            <>

              <label>

                Previous Delay (minutes)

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

              <label>

                Time of Day

                <select
                  name="hour"
                  value={form.hour}
                  onChange={update}
                  className={inputStyle}
                >

                  {Array.from(
                    { length: 24 },
                    (_, i) => (

                      <option key={i} value={i}>
                        {String(i).padStart(2, "0")}:00
                      </option>

                    )
                  )}

                </select>

              </label>

              <label>

                Day of Week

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

              <label>

                Weather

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

              <label>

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

              <label>

                Congestion: {form.congestion}/7

                <input
                  type="range"
                  name="congestion"
                  min="0"
                  max="7"
                  value={form.congestion}
                  onChange={update}
                  className="w-full mt-5 accent-cyan-400"
                />

              </label>

            </>

          ) : (

            <label>

              Reported Delay (minutes)

              <input
                type="number"
                name="manual_delay"
                min="0"
                max="120"
                required
                value={form.manual_delay}
                onChange={update}
                className={inputStyle}
              />

            </label>

          )}

        </fieldset>

        {form.mode === "manual" && (

          <p className="text-yellow-400 mt-5 text-sm">

            Manual mode simulates a reported train
            availability delay. It does not predict
            accidents or authorize emergency movements.

          </p>

        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 rounded-lg p-4 mt-6 font-bold cursor-pointer"
        >

          {loading
            ? "Running Simulation..."
            : "Run Intelligent Recovery Simulation"}

        </button>

        {error && (

          <p className="text-red-400 mt-4">
            {error}
          </p>

        )}

      </form>

      {/* Simulation results */}

      {result && (

        <>

          <div className={panel}>

            <div className="flex items-center gap-3 mb-5">

              <BrainCircuit className="text-cyan-400" />

              <h3 className="text-xl font-semibold">
                Intelligent Recovery Pipeline
              </h3>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {[
                {
                  title: "Delay Input",
                  value: result.predicted_delay === null
                    ? `${result.scheduling_delay} min`
                    : `${result.predicted_delay} min`
                },
                {
                  title: "Scheduling Delay",
                  value: `${result.scheduling_delay} min`
                },
                {
                  title: "Schedules Evaluated",
                  value: recovery.schedules_evaluated
                }
              ].map(item => (

                <div
                  key={item.title}
                  className="bg-slate-800 rounded-xl p-5"
                >

                  <p className="text-slate-400 text-sm">
                    {item.title}
                  </p>

                  <h3 className="text-3xl font-bold text-cyan-400 mt-3">
                    {item.value}
                  </h3>

                </div>

              ))}

            </div>

            <p className="text-slate-400 text-sm mt-4">
              Source: {result.delay_source}
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

            {[
              {
                label: "Original Delay",
                value: `${recovery.before.total_delay}m`,
                color: "text-red-400"
              },
              {
                label: "Optimized Delay",
                value: `${recovery.after.total_delay}m`,
                color: "text-cyan-400"
              },
              {
                label: "Delay Saved",
                value: `${recovery.delay_saved}m`,
                color: recovery.delay_saved >= 0
                  ? "text-green-400"
                  : "text-red-400"
              },
              {
                label: "Delay Reduction",
                value: `${recovery.delay_reduction_percentage}%`,
                color: recovery.delay_reduction_percentage >= 0
                  ? "text-green-400"
                  : "text-red-400"
              }
            ].map(item => (

              <div key={item.label} className={panel}>

                <p className="text-slate-400 text-sm">
                  {item.label}
                </p>

                <h3 className={`text-3xl font-bold mt-3 ${item.color}`}>
                  {item.value}
                </h3>

              </div>

            ))}

          </div>

          {/* Comparison chart */}

          <div className={panel}>

            <h3 className="text-xl font-semibold mb-6">
              Recovery Performance
            </h3>

            <ResponsiveContainer width="100%" height={300}>

              <BarChart data={chartData}>

                <CartesianGrid
                  stroke="#334155"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                />

                <YAxis
                  stroke="#94a3b8"
                  unit="m"
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #475569"
                  }}
                />

                <Legend />

                <Bar
                  dataKey="Before"
                  fill="#ef4444"
                />

                <Bar
                  dataKey="After"
                  fill="#22c55e"
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

          {/* Passenger impact */}

          <div className={panel}>

            <div className="flex items-center gap-3">

              <Users className="text-cyan-400" />

              <h3 className="text-xl font-semibold">
                Passenger Impact
              </h3>

            </div>

            <h2 className={`text-4xl font-bold mt-5 ${
              recovery.passenger_minutes_saved >= 0
                ? "text-green-400"
                : "text-red-400"
            }`}>

              {recovery.passenger_minutes_saved.toLocaleString()}

            </h2>

            <p className="text-slate-400 mt-2">
              Passenger-minutes saved
            </p>

            <p className="text-slate-400 mt-3">

              Affected trains:
              {" "}{recovery.before.affected_trains}
              {" → "}{recovery.after.affected_trains}

            </p>

          </div>

          {/* Cascading impact */}

          <div className={panel}>

            <div className="flex items-center gap-3 mb-5">

              <AlertTriangle className="text-yellow-400" />

              <h3 className="text-xl font-semibold">
                Cascading Delay Analysis
              </h3>

            </div>

            {recovery.original_schedule
              .filter(t => t.secondary_delay > 0)
              .map(t => (

                <div
                  key={t.train_id}
                  className="bg-slate-800 rounded-lg p-4 mb-3"
                >

                  <p className="text-yellow-400">

                    {t.train_id} waits behind {t.blocked_by}

                  </p>

                  <p className="text-slate-400 text-sm mt-2">

                    Secondary delay: {t.secondary_delay} minutes

                  </p>

                </div>

              ))}

            {recovery.before.secondary_delay === 0 && (

              <p className="text-green-400">
                No cascading delays detected.
              </p>

            )}

          </div>

          {/* Recommended sequence */}

          <div className={panel}>

            <h3 className="text-xl font-semibold mb-5">
              Recommended Recovery Sequence
            </h3>

            <div className="flex flex-wrap items-center gap-3">

              {recovery.recommended_sequence.map((id, i) => (

                <div key={id} className="flex items-center gap-3">

                  {i > 0 && (

                    <ArrowRight className="text-slate-500" />

                  )}

                  <div className="bg-cyan-950 border border-cyan-800 rounded-lg p-4 text-center">

                    <TrainFront className="text-cyan-400 mx-auto mb-2" />

                    {id}

                  </div>

                </div>

              ))}

            </div>

            <div className={`flex items-center gap-3 mt-6 ${
              recovery.track_conflict_free
                ? "text-green-400"
                : "text-red-400"
            }`}>

              <ShieldCheck />

              {recovery.track_conflict_free
                ? "No overlapping simulated track occupancy"
                : "Simulated track conflict detected"}

            </div>

          </div>

          {/* Recovery timetable */}

          <div className={panel}>

            <div className="flex items-center gap-3 mb-5">

              <Clock className="text-cyan-400" />

              <h3 className="text-xl font-semibold">
                Recommended Recovery Timetable
              </h3>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="text-slate-400">

                  <tr>

                    {[
                      "Train",
                      "Planned Entry",
                      "Recommended Entry",
                      "Track Exit",
                      "Total Delay"
                    ].map(h => (

                      <th key={h} className="p-3">
                        {h}
                      </th>

                    ))}

                  </tr>

                </thead>

                <tbody>

                  {recovery.optimized_schedule.map(t => (

                    <tr
                      key={t.train_id}
                      className="border-t border-slate-800"
                    >

                      <td className="p-3 text-cyan-400">
                        {t.train_id}
                      </td>

                      <td className="p-3">
                        {t.scheduled_start}m
                      </td>

                      <td className="p-3">
                        {t.actual_start}m
                      </td>

                      <td className="p-3">
                        {t.actual_end}m
                      </td>

                      <td className="p-3">
                        {t.total_delay}m
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            <p className="text-slate-500 text-xs mt-4">
              Times are relative to simulation start.
            </p>

          </div>

        </>

      )}

      <p className="text-slate-500 text-xs">

        Synthetic data. Single shared track simulation.
        Recommendations are for demonstration and
        require human review.

      </p>

    </div>

  );
}
