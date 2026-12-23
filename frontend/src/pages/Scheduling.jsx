
import { useState } from "react";

import {
  CalendarClock,
  TrainFront,
  ArrowRight,
  Clock,
  Users,
  ShieldCheck,
  AlertTriangle,
  Activity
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

import { optimizeSchedule } from "../services/api";

const trainOptions = [
  { id: "RS101", name: "Express A" },
  { id: "RS102", name: "Superfast B" },
  { id: "RS103", name: "Passenger C" },
  { id: "RS104", name: "Express D" },
  { id: "RS105", name: "Freight E" }
];

const inputStyle =
  "w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mt-2 text-white outline-none focus:border-cyan-400";

function MetricCard({ title, value, icon: Icon, color }) {

  return (
    <div className="bg-slate-800 rounded-xl p-5">

      <div className="flex justify-between items-center">

        <p className="text-slate-400 text-sm">
          {title}
        </p>

        <Icon size={22} style={{ color }} />

      </div>

      <h3
        className="text-3xl font-bold mt-4"
        style={{ color }}
      >
        {value}
      </h3>

    </div>
  );
}

function ScheduleTable({ title, schedule }) {

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

      <h3 className="text-xl font-semibold mb-5">
        {title}
      </h3>

      <div className="overflow-x-auto">

        <table className="w-full text-left text-sm">

          <thead className="text-slate-400 border-b border-slate-700">

            <tr>

              {[
                "Train",
                "Planned",
                "Actual",
                "Primary Delay",
                "Cascading Delay",
                "Total Delay"
              ].map(item => (

                <th key={item} className="p-3">
                  {item}
                </th>

              ))}

            </tr>

          </thead>

          <tbody>

            {schedule.map(train => (

              <tr
                key={train.train_id}
                className="border-b border-slate-800"
              >

                <td className="p-3 text-cyan-400">
                  {train.train_id}
                </td>

                <td className="p-3">
                  {train.scheduled_start}m
                </td>

                <td className="p-3">
                  {train.actual_start}m
                </td>

                <td className="p-3">
                  {train.primary_delay}m
                </td>

                <td className="p-3 text-yellow-400">
                  {train.secondary_delay}m
                </td>

                <td className={`p-3 font-semibold ${
                  train.total_delay > 0
                    ? "text-red-400"
                    : "text-green-400"
                }`}>
                  {train.total_delay}m
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      <p className="text-xs text-slate-500 mt-4">
        All times are minutes from the simulation start.
      </p>

    </div>

  );
}

function TrackTimeline({ title, schedule, horizon }) {

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

      <h3 className="text-xl font-semibold mb-5">
        {title}
      </h3>

      <div className="space-y-4">

        {schedule.map(train => (

          <div
            key={train.train_id}
            className="flex items-center gap-3"
          >

            <span className="text-sm text-cyan-400 w-16 shrink-0">
              {train.train_id}
            </span>

            <div className="relative bg-slate-800 h-9 rounded-lg flex-1">

              <div
                title={`${train.train_id}: ${train.actual_start}–${train.actual_end} min`}
                className={`absolute h-full rounded-md flex items-center justify-center text-xs font-bold ${
                  train.total_delay > 20
                    ? "bg-red-600"
                    : train.total_delay > 0
                    ? "bg-amber-600"
                    : "bg-emerald-600"
                }`}
                style={{
                  left: `${train.actual_start / horizon * 100}%`,
                  width: `${(train.actual_end - train.actual_start) / horizon * 100}%`
                }}
              >
                {train.actual_start}m
              </div>

            </div>

          </div>

        ))}

      </div>

      <div className="flex justify-between text-xs text-slate-400 mt-4 ml-20">
        <span>0 min</span>
        <span>{Math.round(horizon / 2)} min</span>
        <span>{horizon} min</span>
      </div>

    </div>

  );
}

export default function Scheduling() {

  const [form, setForm] = useState({
    delayed_train: "RS101",
    delay: 25,
    objective: "total_delay"
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (event) => {

    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: name === "delay"
        ? Number(value)
        : value
    }));

    setResult(null);
  };

  const handleOptimize = async (event) => {

    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {

      const response = await optimizeSchedule(form);

      setResult(response.data);

    } catch (err) {

      setError(
        err.response?.status === 422
          ? "Please check your input values."
          : "Optimization failed. Check the backend."
      );

    } finally {

      setLoading(false);

    }
  };

  const chartData = result ? [

    {
      name: "Total Delay",
      Before: result.before.total_delay,
      After: result.after.total_delay
    },

    {
      name: "Cascading Delay",
      Before: result.before.secondary_delay,
      After: result.after.secondary_delay
    }

  ] : [];

  const horizon = result
    ? Math.max(
        ...result.original_schedule.map(t => t.actual_end),
        ...result.optimized_schedule.map(t => t.actual_end)
      ) + 5
    : 1;

  return (

    <div className="space-y-6">

      {/* Page heading */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex items-center gap-3">

          <CalendarClock
            size={35}
            className="text-cyan-400"
          />

          <div>

            <h2 className="text-2xl font-bold">
              Intelligent Railway Scheduling
            </h2>

            <p className="text-slate-400 text-sm mt-1">
              Conflict-aware scheduling and cascading delay reduction
            </p>

          </div>

        </div>

      </div>

      {/* Scheduling form */}

      <form
        onSubmit={handleOptimize}
        className="bg-slate-900 border border-slate-800 rounded-xl p-6"
      >

        <h3 className="text-xl font-semibold mb-5">
          Configure Scheduling Scenario
        </h3>

        <fieldset
          disabled={loading}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >

          <label className="text-sm text-slate-300">

            Delayed Train

            <select
              name="delayed_train"
              value={form.delayed_train}
              onChange={update}
              className={inputStyle}
            >

              {trainOptions.map(train => (

                <option
                  key={train.id}
                  value={train.id}
                >
                  {train.id} - {train.name}
                </option>

              ))}

            </select>

          </label>

          <label className="text-sm text-slate-300">

            Primary Delay (minutes)

            <input
              type="number"
              name="delay"
              min="0"
              max="120"
              required
              value={form.delay}
              onChange={update}
              className={inputStyle}
            />

          </label>

          <label className="text-sm text-slate-300">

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

        </fieldset>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 rounded-lg p-4 font-semibold cursor-pointer"
        >

          {loading
            ? "Evaluating Train Schedules..."
            : "Generate Optimized Schedule"}

        </button>

        {error && (
          <p className="text-red-400 mt-4">
            {error}
          </p>
        )}

      </form>

      {!result && (

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">

          <Activity
            size={55}
            className="text-slate-600 mx-auto mb-4"
          />

          <p className="text-slate-400">
            Configure a disruption and generate an optimized schedule.
          </p>

        </div>

      )}

      {result && (

        <>

          {/* Result metrics */}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

            <MetricCard
              title="Train-Minutes Saved"
              value={`${result.delay_saved}m`}
              icon={Clock}
              color={result.delay_saved >= 0 ? "#22c55e" : "#ef4444"}
            />

            <MetricCard
              title="Delay Reduction"
              value={`${result.delay_reduction_percentage}%`}
              icon={Activity}
              color={result.delay_reduction_percentage >= 0 ? "#22d3ee" : "#ef4444"}
            />

            <MetricCard
              title="Passenger-Minutes Saved"
              value={result.passenger_minutes_saved.toLocaleString()}
              icon={Users}
              color={result.passenger_minutes_saved >= 0 ? "#22c55e" : "#ef4444"}
            />

            <MetricCard
              title="Schedules Evaluated"
              value={result.schedules_evaluated}
              icon={CalendarClock}
              color="#a78bfa"
            />

          </div>

          {/* Validation */}

          <div className={`border rounded-xl p-5 flex items-center gap-3 ${
            result.track_conflict_free
              ? "bg-green-950/30 border-green-800"
              : "bg-red-950/30 border-red-800"
          }`}>

            <ShieldCheck
              className={
                result.track_conflict_free
                  ? "text-green-400"
                  : "text-red-400"
              }
            />

            <p>
              {result.track_conflict_free
                ? "Optimized schedule has no overlapping simulated track occupancy."
                : "Track occupancy conflict detected."}
            </p>

          </div>

          {/* Recommended sequence */}

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

            <h3 className="text-xl font-semibold mb-5">
              Recommended Train Sequence
            </h3>

            <div className="flex flex-wrap items-center gap-3">

              {result.recommended_sequence.map((id, index) => (

                <div
                  key={id}
                  className="flex items-center gap-3"
                >

                  {index > 0 && (
                    <ArrowRight
                      size={18}
                      className="text-slate-500"
                    />
                  )}

                  <div className="bg-cyan-950 border border-cyan-800 rounded-lg p-4 text-center">

                    <TrainFront
                      className="text-cyan-400 mx-auto mb-2"
                    />

                    <p className="font-semibold text-cyan-400">
                      {id}
                    </p>

                  </div>

                </div>

              ))}

            </div>

          </div>

          {/* Comparison chart */}

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

            <h3 className="text-xl font-semibold mb-5">
              Before vs After Optimization
            </h3>

            <ResponsiveContainer width="100%" height={300}>

              <BarChart data={chartData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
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
                    border: "1px solid #475569",
                    color: "#ffffff"
                  }}
                />

                <Legend />

                <Bar
                  dataKey="Before"
                  fill="#ef4444"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="After"
                  fill="#22c55e"
                  radius={[5, 5, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

          {/* Track occupancy timelines */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            <TrackTimeline
              title="Original Track Schedule"
              schedule={result.original_schedule}
              horizon={horizon}
            />

            <TrackTimeline
              title="Optimized Track Schedule"
              schedule={result.optimized_schedule}
              horizon={horizon}
            />

          </div>

          {/* Cascading delay information */}

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

            <div className="flex items-center gap-3 mb-5">

              <AlertTriangle className="text-yellow-400" />

              <h3 className="text-xl font-semibold">
                Cascading Delay Analysis
              </h3>

            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">

              <div className="bg-slate-800 rounded-lg p-4">

                <p className="text-slate-400 text-sm">
                  Original Cascading Delay
                </p>

                <h3 className="text-3xl font-bold text-red-400 mt-2">
                  {result.before.secondary_delay}m
                </h3>

              </div>

              <div className="bg-slate-800 rounded-lg p-4">

                <p className="text-slate-400 text-sm">
                  Optimized Cascading Delay
                </p>

                <h3 className="text-3xl font-bold text-green-400 mt-2">
                  {result.after.secondary_delay}m
                </h3>

              </div>

            </div>

            {result.original_schedule
              .filter(train => train.secondary_delay > 0)
              .map(train => (

                <div
                  key={train.train_id}
                  className="bg-slate-800 rounded-lg p-4 mb-3"
                >

                  <p className="text-yellow-400 font-medium">

                    {train.train_id} waits behind {train.blocked_by}

                  </p>

                  <p className="text-slate-400 text-sm mt-2">

                    Additional waiting:
                    {" "}{train.secondary_delay} minutes

                  </p>

                </div>

              ))}

            {result.before.secondary_delay === 0 && (
              <p className="text-green-400">
                No cascading delays in the original scenario.
              </p>
            )}

          </div>

          <ScheduleTable
            title="Original Train Schedule"
            schedule={result.original_schedule}
          />

          <ScheduleTable
            title="Optimized Train Schedule"
            schedule={result.optimized_schedule}
          />

        </>

      )}

      <p className="text-xs text-slate-500">

        Simulation only. Five fictional trains sharing one
        track segment. Recommendations are not authorized
        railway operating instructions.

      </p>

    </div>

  );
}
