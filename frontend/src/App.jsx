import RecoverySummary from "./pages/RecoverySummary";
import Analytics from "./pages/Analytics";
import Simulator from "./pages/Simulator";
import Passenger from "./pages/Passenger";
import Prediction from "./pages/Prediction";
import Scheduling from "./pages/Scheduling";
import { useState, useEffect } from "react";
import {
  getTrains,
  getStations,
  getDashboard
} from "./services/api";
import {
  TrainFront,
  LayoutDashboard,
  Network,
  BrainCircuit,
  CalendarClock,
  FlaskConical,
  BarChart3,
  Users,
  Bell,
  Clock,
  AlertTriangle,
  Activity,
  ArrowRight,
  Radio
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Railway Network", icon: Network },
  { name: "Delay Prediction", icon: BrainCircuit },
  { name: "Smart Scheduling", icon: CalendarClock },
  { name: "Disruption Lab", icon: FlaskConical },
  { name: "Passenger View", icon: Users },
  { name: "Analytics", icon: BarChart3 }
];

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-slate-400 text-sm">{title}</p>
        <Icon size={22} style={{ color }} />
      </div>
      <h2 className="text-3xl font-bold mt-4" style={{ color }}>
        {value}
      </h2>
    </div>
  );
}


function RailwayNetwork({ stations = [], trains = [] }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

      <h2 className="text-xl font-semibold">
        Railway Network Monitor
      </h2>

      <p className="text-slate-400 text-sm mt-2">
        Visakhapatnam – Vijayawada Corridor
      </p>

      <div className="overflow-x-auto">

        <svg
          viewBox="0 0 900 170"
          className="w-full min-w-[650px] mt-6"
        >

          <line
            x1="50"
            y1="85"
            x2="850"
            y2="85"
            stroke="#475569"
            strokeWidth="5"
          />

          {stations.map((station, i) => (
            <g key={station.code}>

              <circle
                cx={50 + i * 100}
                cy="85"
                r="9"
                fill="#22d3ee"
                stroke="#164e63"
                strokeWidth="4"
              />

              <text
                x={50 + i * 100}
                y="115"
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="13"
              >
                {station.code}
              </text>

            </g>
          ))}

          {trains.map((train) => {

            const stationIndex = stations.findIndex(
              station => station.name === train.station
            );

            if (stationIndex === -1) return null;

            const x = 50 + stationIndex * 100;

            const color =
              train.delay === 0
                ? "#22c55e"
                : train.delay >= 20
                ? "#ef4444"
                : "#f59e0b";

            return (
              <g key={train.id}>

                <rect
                  x={x - 25}
                  y="50"
                  width="50"
                  height="22"
                  rx="5"
                  fill={color}
                />

                <text
                  x={x}
                  y="42"
                  textAnchor="middle"
                  fill={color}
                  fontSize="12"
                >
                  {train.id}
                </text>

              </g>
            );
          })}

        </svg>

      </div>

      <div className="flex flex-wrap gap-6 text-sm">
        <span className="text-green-400">● On Time</span>
        <span className="text-yellow-400">● Minor Delay</span>
        <span className="text-red-400">● Major Delay</span>
        <span className="text-cyan-400">● Station</span>
      </div>

    </div>
  );
}


function TrainTable({ trains }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h2 className="text-xl font-semibold mb-5">Train Status Monitor</h2>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-400 border-b border-slate-700">
            <tr>
              {["Train ID", "Train Name", "Station", "Delay", "Status"].map(h => (
                <th key={h} className="p-3">{h}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {trains.map(train => (
              <tr
                key={train.id}
                className="border-b border-slate-800 hover:bg-slate-800"
              >
                <td className="p-3 text-cyan-400">{train.id}</td>
                <td className="p-3">{train.name}</td>
                <td className="p-3 text-slate-400">{train.station}</td>
                <td className="p-3">{train.delay} min</td>
                <td className="p-3">
                  <span className={
                    train.delay === 0
                      ? "text-green-400"
                      : train.delay >= 20
                      ? "text-red-400"
                      : "text-yellow-400"
                  }>
                    {train.delay === 0 ? "On Time" : "Delayed"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function App() {
  const [launched, setLaunched] = useState(false);
  const [page, setPage] = useState("Dashboard");

  const [trains, setTrains] = useState([]);
  const [stations, setStations] = useState([]);

  const [stats, setStats] = useState({
    total_trains: 0,
    delayed_trains: 0,
    total_delay: 0,
    on_time_rate: 0
  });

  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [trainResponse, stationResponse, dashboardResponse] =
          await Promise.all([
            getTrains(),
            getStations(),
            getDashboard()
          ]);

        setTrains(trainResponse.data);
        setStations(stationResponse.data);
        setStats(dashboardResponse.data);

        setConnected(true);
      } catch (error) {
        console.error("Backend connection failed:", error);
        setConnected(false);
      } finally {
        setLoading(false);
      }
    }

    fetchData();

    const interval = setInterval(fetchData, 10000);

    return () => clearInterval(interval);
  }, []);

  const delayed = stats.delayed_trains;
  const totalDelay = stats.total_delay;
  const onTime = stats.on_time_rate;

  if (!launched) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-6">
        <TrainFront size={75} className="text-cyan-400 mb-6" />

        <h1 className="text-5xl font-bold text-cyan-400">
          RailSync AI
        </h1>

        <p className="text-slate-400 mt-4 text-lg">
          Intelligent Railway Scheduling and Delay Prediction System
        </p>

        <button
          onClick={() => setLaunched(true)}
          className="mt-8 bg-cyan-600 hover:bg-cyan-700 px-6 py-3 rounded-lg flex items-center gap-3 cursor-pointer"
        >
          Launch Control Centre <ArrowRight size={20} />
        </button>

        <p className="mt-6 text-slate-500 text-sm">
          Predict • Prevent • Optimize
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">

      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-slate-900 border-r border-slate-800 p-5 flex flex-col">

        <div className="flex items-center gap-3 mb-10">
          <TrainFront size={32} className="text-cyan-400" />
          <div>
            <h1 className="text-xl font-bold text-cyan-400">RailSync AI</h1>
            <p className="text-xs text-slate-500">Control Centre</p>
          </div>
        </div>

        <nav className="space-y-2">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setPage(name)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm cursor-pointer transition ${
                page === name
                  ? "bg-cyan-600/20 text-cyan-400"
                  : "text-slate-400 hover:bg-slate-800"
              }`}
            >
              <Icon size={20} />
              {name}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-10">
          <p className="text-yellow-400 text-xs flex items-center gap-2">
            <Radio size={15} /> Simulation Mode
          </p>
          <p className="text-slate-500 text-xs mt-2">IGNITE 2026 | PS 06</p>
        </div>

      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">

        <header className="border-b border-slate-800 p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">{page}</h2>
            <p className="text-slate-400 text-sm mt-1">
              Visakhapatnam – Vijayawada Railway Corridor
            </p>
          </div>
          <div className="flex items-center gap-5">

  <div className="flex items-center gap-2 text-sm">

    <span className={`w-3 h-3 rounded-full ${
      loading
        ? "bg-yellow-400"
        : connected
        ? "bg-green-400 animate-pulse"
        : "bg-red-500"
    }`} />

    <span className={
      loading
        ? "text-yellow-400"
        : connected
        ? "text-green-400"
        : "text-red-400"
    }>
      {loading
        ? "Connecting..."
        : connected
        ? "Backend Connected"
        : "Backend Offline"}
    </span>

  </div>

  <Bell size={23} className="text-slate-400" />

</div>
        </header>

        <div className="p-6 space-y-6">

          {page === "Dashboard" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard title="Active Trains" value={trains.length}
                  icon={TrainFront} color="#22d3ee" />

                <StatCard title="Delayed Trains" value={delayed}
                  icon={Clock} color="#f59e0b" />

                <StatCard title="Total Delay" value={`${totalDelay}m`}
                  icon={AlertTriangle} color="#ef4444" />

                <StatCard title="On-Time Rate" value={`${onTime}%`}
                  icon={Activity} color="#22c55e" />
              </div>

              <RailwayNetwork stations={stations} trains={trains} />
              <RecoverySummary setPage={setPage} />

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="flex items-center gap-3">
                  <BrainCircuit className="text-cyan-400" />
                  <h2 className="text-xl font-semibold">Disruption Overview</h2>
                </div>

                <p className="text-yellow-400 mt-4">
                  RS102 has a reported delay of 25 minutes.
                </p>

                <p className="text-slate-400 text-sm mt-2">
                  Review the affected train before generating a recovery schedule.
                </p>

                <button
                  onClick={() => setPage("Smart Scheduling")}
                  className="mt-5 bg-cyan-600 hover:bg-cyan-700 px-5 py-3 rounded-lg cursor-pointer"
                >
                  Review Scheduling
                </button>
              </div>

              <TrainTable trains={trains} />
            </>
          ) : page === "Railway Network" ? (
  <>
    <RailwayNetwork stations={stations} trains={trains} />
    <TrainTable trains={trains} />
  </>
) : page === "Delay Prediction" ? (
  <Prediction />
) : page === "Smart Scheduling" ? (
  <Scheduling />
) : page === "Disruption Lab" ? (
  <Simulator />
) : page === "Passenger View" ? (
  <Passenger />
) : page === "Analytics" ? (
  <Analytics />
) : (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
              <BrainCircuit size={55} className="text-cyan-400 mx-auto mb-5" />

              <h2 className="text-2xl font-bold">{page}</h2>

              <p className="text-slate-400 mt-3">
                Module awaiting backend implementation.
              </p>

              <button
                onClick={() => setPage("Dashboard")}
                className="mt-6 bg-cyan-600 px-5 py-3 rounded-lg cursor-pointer"
              >
                Return to Dashboard
              </button>
            </div>
          )}

          <p className="text-xs text-slate-500">
            Prototype using fictional trains and simulated railway data.
          </p>

        </div>
      </main>
    </div>
  );
}

export default App;
