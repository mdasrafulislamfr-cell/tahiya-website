import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// Single axios instance for the entire app. `withCredentials` is required so
// the backend's HttpOnly session_token cookie is sent on every request.
const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  withCredentials: true,
});

export default api;
