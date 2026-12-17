import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  withCredentials: true,
});

// Refresh the access token once when a protected API returns 401.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;

    if (error.response?.status === 401 && request &&
        !request._retry && !request.url?.includes("/auth/")) {
      request._retry = true;
      try {
        await api.post("/auth/refresh");
        return api(request);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("user");
          localStorage.removeItem("userData");
          window.location.href = "/login";
        }
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);

export default api;