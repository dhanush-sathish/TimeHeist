import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000",
});

// Attach token on every request
API.interceptors.request.use((cfg)=>{
  const t = localStorage.getItem("th_token");
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// Auto-logout on 401
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if (status === 401) {
      // clear token and hard-redirect to login
      localStorage.removeItem("th_token");
      // optional: small flag so you can show a toast on next load
      sessionStorage.setItem("th_reason", "expired");
      window.location.assign("/"); // go back to AuthGate
      return; // stop
    }
    return Promise.reject(err);
  }
);

export default API;
