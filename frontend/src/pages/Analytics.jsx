
import { useState, useEffect } from "react";

import {
  BarChart3,
  BrainCircuit,
  Database,
  Clock,
  Users,
  RefreshCw
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

import {
  getDashboard,
  getModelMetrics,
  optimizeSchedule
} from "../services/api";

const panel =
  "bg-slate-900 border border-slate-800 rounded-xl p-6";

const tooltipStyle = {
  backgroundColor: "#1e293b",
  border: "1px solid #475569",
  color: "#ffffff"
};

function Metric({ label, value, color = "text-cyan-400" }) {

  return (

    <div className="bg-slate-800 rounded-xl p-5">

      <p className="text-slate-400 text-sm">
        {label}
      </p>

      <h3 className={`text-3xl font-bold mt-3 ${color}`}>
        {value}
      </h3>

    </div>

  );
}

export default function Analytics() {

  const [metrics, setMetrics] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [recovery, setRecovery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {

    setLoading(true);
    setError("");

    try {

      const [modelResponse, dashboardResponse, scheduleResponse] =
        await Promise.all([

          getModelMetrics(),

          getDashboard(),

          optimizeSchedule({
            delayed_train: "RS101",
            delay: 25,
            objective: "total_delay"
          })

        ]);

      setMetrics(modelResponse.data);
      setDashboard(dashboardResponse.data);
      setRecovery(scheduleResponse.data);

    } catch {

      setError(
        "Unable to retrieve analytics. Check the backend."
      );

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const datasetChart = metrics ? [

    {
      name: "Training",
      value: metrics.training_records
    },

    {
      name: "Testing",
      value: metrics.testing_records
    }

  ] : [];

  const trainChart = dashboard ? [

    {
      name: "On Time",
      value:
        dashboard.total_trains -
        dashboard.delayed_trains
    },

    {
      name: "Delayed",
      value: dashboard.delayed_trains
    }

  ] : [];

  const recoveryChart = recovery ? [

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

      {/* Heading */}

      <div className={panel}>

        <div className="flex justify-between items-center">

          <div className="flex items-center gap-4">

            <BarChart3
              size={36}
              className="text-cyan-400"
            />

            <div>

              <h2 className="text-2xl font-bold">
                Performance Analytics
              </h2>

              <p className="text-slate-400 mt-2">
                Machine learning and railway optimization insights
              </p>

            </div>

          </div>

          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 rounded-lg p-3"
          >

            <RefreshCw size={22} />

          </button>

        </div>

      </div>

      {loading && (

        <p className="text-slate-400">
          Loading analytics...
        </p>

      )}

      {error && (

        <p className="text-red-400">
          {error}
        </p>

      )}

      {!loading && !error && metrics &&
        dashboard && recovery && (

        <>

          {/* ML performance */}

          <div className={panel}>

            <div className="flex items-center gap-3 mb-6">

              <BrainCircuit className="text-cyan-400" />

              <h3 className="text-xl font-semibold">
                Machine Learning Performance
              </h3>

            </div>

            <p className="text-slate-400 mb-5">
              Selected model: {metrics.selected_model}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

              <Metric
                label="Dataset Records"
                value={metrics.total_records.toLocaleString()}
              />

              <Metric
                label="R² Score"
                value={metrics.r2}
                color="text-green-400"
              />

              <Metric
                label="Mean Absolute Error"
                value={`${metrics.mae} min`}
              />

              <Metric
                label="Root Mean Square Error"
                value={`${metrics.rmse} min`}
              />

            </div>

            <p className="text-slate-500 text-sm mt-5">

              Evaluation performed on synthetic testing data.
              R² measures explained variation, not classification accuracy.

            </p>

          </div>

          {/* Dataset and train distribution */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            <div className={panel}>

              <div className="flex items-center gap-3">

                <Database className="text-cyan-400" />

                <h3 className="text-xl font-semibold">
                  Dataset Distribution
                </h3>

              </div>

              <ResponsiveContainer width="100%" height={280}>

                <PieChart>

                  <Pie
                    data={datasetChart}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={3}
                    label
                  >

                    <Cell fill="#06b6d4" />
                    <Cell fill="#a78bfa" />

                  </Pie>

                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            </div>

            <div className={panel}>

              <h3 className="text-xl font-semibold">
                Reported Train Status
              </h3>

              <ResponsiveContainer width="100%" height={280}>

                <PieChart>

                  <Pie
                    data={trainChart}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={3}
                    label
                  >

                    <Cell fill="#22c55e" />
                    <Cell fill="#f59e0b" />

                  </Pie>

                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            </div>

          </div>

          {/* Scheduling benchmark */}

          <div className={panel}>

            <div className="flex items-center gap-3">

              <Clock className="text-cyan-400" />

              <h3 className="text-xl font-semibold">
                Scheduling Benchmark
              </h3>

            </div>

            <p className="text-slate-400 text-sm mt-3 mb-6">

              Scenario: RS101 with a 25-minute primary delay.
              Objective: Minimum total delay.

            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

              <Metric
                label="Original Total Delay"
                value={`${recovery.before.total_delay}m`}
                color="text-red-400"
              />

              <Metric
                label="Optimized Total Delay"
                value={`${recovery.after.total_delay}m`}
              />

              <Metric
                label="Delay Saved"
                value={`${recovery.delay_saved}m`}
                color="text-green-400"
              />

              <Metric
                label="Delay Reduction"
                value={`${recovery.delay_reduction_percentage}%`}
                color="text-green-400"
              />

            </div>

            <div className="mt-8">

              <ResponsiveContainer width="100%" height={320}>

                <BarChart data={recoveryChart}>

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

                  <Tooltip contentStyle={tooltipStyle} />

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

          </div>

          {/* Passenger impact */}

          <div className={panel}>

            <div className="flex items-center gap-3 mb-6">

              <Users className="text-cyan-400" />

              <h3 className="text-xl font-semibold">
                Passenger and Operational Impact
              </h3>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              <Metric
                label="Passenger-Minutes Saved"
                value={recovery.passenger_minutes_saved.toLocaleString()}
                color="text-green-400"
              />

              <Metric
                label="Affected Trains"
                value={`${recovery.before.affected_trains} → ${recovery.after.affected_trains}`}
              />

              <Metric
                label="Schedules Evaluated"
                value={recovery.schedules_evaluated}
              />

            </div>

          </div>

        </>

      )}

      <p className="text-slate-500 text-xs">

        All results are generated from synthetic data and
        a simplified single-track scheduling simulation.
        The benchmark is not a record of live railway operations.

      </p>

    </div>

  );
}
