import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// send the saved token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("insuremate_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// if the saved token stops working, clear it and go back to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("insuremate_token")) {
      localStorage.removeItem("insuremate_token");
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export default api;