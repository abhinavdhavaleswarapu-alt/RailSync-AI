
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8001/api",
  timeout: 10000
});

export const getTrains = () =>
  api.get("/trains");

export const getStations = () =>
  api.get("/stations");

export const getDashboard = () =>
  api.get("/dashboard");

export const predictDelay = (data) =>
  api.post("/predict", data);

export const getModelMetrics = () =>
  api.get("/model-metrics");

export const optimizeSchedule = (data) =>
  api.post("/optimize", data);

export const runSimulation = (data) =>
  api.post("/simulate", data);

export default api;
