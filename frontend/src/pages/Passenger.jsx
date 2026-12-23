
import { useState, useEffect } from "react";

import {
  Users,
  Search,
  TrainFront,
  Clock,
  MapPin,
  AlertTriangle,
  RefreshCw
} from "lucide-react";

import {
  getTrains,
  getStations
} from "../services/api";

const panel =
  "bg-slate-900 border border-slate-800 rounded-xl p-6";

export default function Passenger() {

  const [trains, setTrains] = useState([]);
  const [stations, setStations] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {

    setLoading(true);
    setError("");

    try {

      const [trainResponse, stationResponse] =
        await Promise.all([
          getTrains(),
          getStations()
        ]);

      setTrains(trainResponse.data);
      setStations(stationResponse.data);

    } catch {

      setError(
        "Unable to retrieve train information. Check the backend."
      );

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredTrains = trains.filter(train => {

    const query = search.toLowerCase();

    return (
      train.id.toLowerCase().includes(query) ||
      train.name.toLowerCase().includes(query) ||
      train.station.toLowerCase().includes(query)
    );

  });

  const selectedTrain = trains.find(
    train => train.id === selectedId
  );

  const stationIndex = selectedTrain
    ? stations.findIndex(
        station => station.name === selectedTrain.station
      )
    : -1;

  return (

    <div className="space-y-6">

      {/* Page heading */}

      <div className={panel}>

        <div className="flex items-center gap-4">

          <Users
            size={36}
            className="text-cyan-400"
          />

          <div>

            <h2 className="text-2xl font-bold">
              Passenger Information Centre
            </h2>

            <p className="text-slate-400 mt-2">
              Search trains and check reported delay information
            </p>

          </div>

        </div>

      </div>

      {/* Search section */}

      <div className={panel}>

        <h3 className="text-xl font-semibold mb-5">
          Find Your Train
        </h3>

        <div className="flex gap-3">

          <div className="relative flex-1">

            <Search
              className="absolute left-4 top-4 text-slate-400"
              size={20}
            />

            <input
              type="text"
              placeholder="Enter train ID, name or station..."
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-4 pl-12 outline-none focus:border-cyan-400"
            />

          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="bg-cyan-600 hover:bg-cyan-700 rounded-lg px-5 disabled:opacity-50"
          >

            <RefreshCw size={22} />

          </button>

        </div>

        {loading && (
          <p className="text-slate-400 mt-4">
            Loading train information...
          </p>
        )}

        {error && (
          <p className="text-red-400 mt-4">
            {error}
          </p>
        )}

      </div>

      {/* Available trains */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

        {filteredTrains.map(train => (

          <button
            key={train.id}
            onClick={() => setSelectedId(train.id)}
            className={`text-left rounded-xl border p-6 cursor-pointer ${
              selectedId === train.id
                ? "bg-cyan-950 border-cyan-500"
                : "bg-slate-900 border-slate-800 hover:border-cyan-600"
            }`}
          >

            <div className="flex justify-between items-center">

              <TrainFront
                size={30}
                className="text-cyan-400"
              />

              <span className={`text-sm ${
                train.delay === 0
                  ? "text-green-400"
                  : "text-yellow-400"
              }`}>

                {train.delay === 0
                  ? "On Time"
                  : "Delayed"}

              </span>

            </div>

            <h3 className="text-xl font-bold mt-4">
              {train.name}
            </h3>

            <p className="text-cyan-400 mt-1">
              {train.id}
            </p>

            <div className="flex items-center gap-2 mt-5 text-slate-400">

              <MapPin size={16} />

              {train.station}

            </div>

            <div className="flex items-center gap-2 mt-3">

              <Clock
                size={16}
                className="text-slate-400"
              />

              <span className={
                train.delay === 0
                  ? "text-green-400"
                  : "text-yellow-400"
              }>

                {train.delay === 0
                  ? "No reported delay"
                  : `${train.delay} minutes late`}

              </span>

            </div>

          </button>

        ))}

      </div>

      {!loading && !error &&
        filteredTrains.length === 0 && (

          <div className={panel}>

            <p className="text-slate-400 text-center">
              No matching trains found.
            </p>

          </div>

      )}

      {/* Selected train details */}

      {selectedTrain && (

        <>

          <div className={panel}>

            <h3 className="text-xl font-semibold mb-6">
              Selected Train Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              <div className="bg-slate-800 rounded-lg p-5">

                <p className="text-slate-400">
                  Train
                </p>

                <h3 className="text-2xl font-bold text-cyan-400 mt-2">
                  {selectedTrain.id}
                </h3>

                <p className="mt-2">
                  {selectedTrain.name}
                </p>

              </div>

              <div className="bg-slate-800 rounded-lg p-5">

                <p className="text-slate-400">
                  Reported Station
                </p>

                <h3 className="text-2xl font-bold mt-2">
                  {selectedTrain.station}
                </h3>

              </div>

              <div className="bg-slate-800 rounded-lg p-5">

                <p className="text-slate-400">
                  Reported Delay
                </p>

                <h3 className={`text-3xl font-bold mt-2 ${
                  selectedTrain.delay === 0
                    ? "text-green-400"
                    : "text-yellow-400"
                }`}>

                  {selectedTrain.delay} min

                </h3>

              </div>

            </div>

          </div>

          {/* Railway corridor */}

          <div className={panel}>

            <h3 className="text-xl font-semibold mb-6">
              Railway Corridor
            </h3>

            <div className="space-y-3">

              {stations.map((station, index) => (

                <div
                  key={station.code}
                  className={`flex items-center gap-4 p-4 rounded-lg ${
                    index === stationIndex
                      ? "bg-cyan-950 border border-cyan-700"
                      : "bg-slate-800"
                  }`}
                >

                  <div className={`w-4 h-4 rounded-full ${
                    index === stationIndex
                      ? "bg-cyan-400 animate-pulse"
                      : "bg-slate-500"
                  }`} />

                  <div className="flex-1">

                    <p className="font-medium">
                      {station.name}
                    </p>

                    <p className="text-xs text-slate-400">
                      {station.code}
                    </p>

                  </div>

                  {index === stationIndex && (

                    <span className="text-cyan-400 text-sm">
                      Reported Location
                    </span>

                  )}

                </div>

              ))}

            </div>

          </div>

          {/* Passenger advisory */}

          <div className={panel}>

            <div className="flex gap-3 items-center">

              <AlertTriangle
                className="text-yellow-400"
              />

              <h3 className="text-xl font-semibold">
                Passenger Advisory
              </h3>

            </div>

            <p className="text-slate-300 mt-4">

              {selectedTrain.delay === 0

                ? "No delay is reported for this train in the current simulation."

                : `This train has a reported delay of ${selectedTrain.delay} minutes in the current simulation.`}

            </p>

          </div>

        </>

      )}

      <p className="text-xs text-slate-500">

        Demonstration only. Fictional trains and simulated
        railway information. Not a live passenger tracking service.

      </p>

    </div>

  );
}
