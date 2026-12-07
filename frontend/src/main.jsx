import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import './index.css'
import App from './App.jsx'
import { NODE_API_URL, PY_API_URL } from './config/api'
import { isDemoSession } from './utils/authUtils'
import { resolveDemoApiResponse, shouldBypassDemoAdapter } from './utils/demoAxiosAdapter'

// Purge expired local tokens immediately on boot so stale sessions never trigger "jwt expired" in Demo Mode or public routes
try {
  const existingToken = localStorage.getItem("getplaced_token");
  if (existingToken && existingToken.split(".").length === 3) {
    const payload = JSON.parse(atob(existingToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload?.exp && payload.exp * 1000 <= Date.now()) {
      localStorage.removeItem("getplaced_token");
      localStorage.removeItem("getplaced_user");
    }
  }
} catch {
  // Ignore malformed token payload
}

axios.defaults.withCredentials = true;
const defaultAxiosAdapter = axios.getAdapter(axios.defaults.adapter);

axios.defaults.adapter = (config) => {
  const url = config?.url || "";
  const isPythonRequest = Boolean(PY_API_URL && url.startsWith(PY_API_URL)) || (!NODE_API_URL && url.includes(":8000"));
  const isNodeOrRelativeApi = Boolean(NODE_API_URL && url.startsWith(NODE_API_URL)) || url.startsWith("/api/");

  if (
    isDemoSession() &&
    isNodeOrRelativeApi &&
    !isPythonRequest &&
    !shouldBypassDemoAdapter(url, config?.method)
  ) {
    return resolveDemoApiResponse(config);
  }
  return defaultAxiosAdapter(config);
};

axios.interceptors.request.use((config) => {
  if (!isDemoSession()) {
    const token = localStorage.getItem("getplaced_token");
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const msg = error?.response?.data?.message || "";
    if (status === 401 && /jwt|token|authorized/i.test(msg) && !isDemoSession()) {
      localStorage.removeItem("getplaced_token");
      localStorage.removeItem("getplaced_user");
    }
    return Promise.reject(error);
  }
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
