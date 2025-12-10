import axios from "axios";

// Apunta al BFF (LoadBalancer / dominio)
// En dev: http://localhost:3200
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3200",
});

export default api;
