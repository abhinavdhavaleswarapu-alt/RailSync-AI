
import { useState, useEffect } from "react";
import {
  BrainCircuit,
  TrendingDown,
  Users,
  ShieldCheck,
  ArrowRight
} from "lucide-react";

import {
  getModelMetrics,
  optimizeSchedule
} from "../services/api";

export default function RecoverySummary({ setPage }) {

  const [metrics, setMetrics] = useState(null);
  const [recovery, setRecovery] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {

    Promise.all([
      getModelMetrics(),

      optimizeSchedule({
        delayed_train: "RS101",
        delay: 25,
        objective: "total_delay"
      })

    ]).then(([model, schedule]) => {

      setMetrics(model.data);
      setRecovery(schedule.data);

    }).catch(() => {

      setError("Recovery statistics unavailable.");

    });

  }, []);

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

      <div className="flex items-center gap-3 mb-5">

        <BrainCircuit
          size={30}
          className="text-cyan-400"
        />

        <div>

          <h2 className="text-xl font-bold">
            Intelligent Recovery Performance
          </h2>

          <p className="text-slate-400 text-sm mt-1">
            Prediction and scheduling benchmark
          </p>

        </div>

      </div>

      {error && (
        <p className="text-red-400">{error}</p>
      )}

      {!error && (!metrics || !recovery) && (
        <p className="text-slate-400">
          Loading performance statistics...
        </p>
      )}

      {metrics && recovery && (

        <>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

            {[
              {
                label: "Prediction MAE",
                value: `${metrics.mae} min`,
                icon: BrainCircuit
              },
              {
                label: "Delay Reduction",
                value: `${recovery.delay_reduction_percentage}%`,
                icon: TrendingDown
              },
              {
                label: "Passenger-Minutes Saved",
                value: recovery.passenger_minutes_saved.toLocaleString(),
                icon: Users
              },
              {
                label: "Schedules Evaluated",
                value: recovery.schedules_evaluated,
                icon: ShieldCheck
              }
            ].map(({ label, value, icon: Icon }) => (

              <div
                key={label}
                className="bg-slate-800 rounded-xl p-5"
              >

                <Icon className="text-cyan-400 mb-3" />

                <p className="text-slate-400 text-sm">
                  {label}
                </p>

                <h3 className="text-3xl font-bold text-green-400 mt-3">
                  {value}
                </h3>

              </div>

            ))}

          </div>

          <p className="text-slate-500 text-xs mt-4">
            Synthetic-data benchmark: RS101 with a
            25-minute primary delay.
          </p>

        </>

      )}

      <button
        onClick={() => setPage("Disruption Lab")}
        className="mt-6 bg-cyan-600 hover:bg-cyan-700 rounded-lg px-5 py-3 flex items-center gap-3 cursor-pointer"
      >

        Launch Intelligent Recovery

        <ArrowRight size={20} />

      </button>

    </div>

  );
}
