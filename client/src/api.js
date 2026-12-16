import axios from "axios";

export const backendUrl = import.meta.env.VITE_ADMIN_BACKEND_URL || "http://localhost:4000";

export const api = axios.create({ baseURL: `${backendUrl}/api` });

// when the backend says "Not authorized" the token is expired or invalid:
// tell the app so it can log the user out
api.interceptors.response.use((response) => {
  if (response.data?.success === false && response.data?.message === "Not authorized") {
    window.dispatchEvent(
      new CustomEvent("auth-expired", { detail: response.config.headers?.get?.("token") }),
    );
  }
  return response;
});

// every backend call goes through here, it always returns { success, message, ...data }
export const call = async (path, token, body = {}) => {
  try {
    const { data } = await api.post(path, body, { headers: { token } });
    return data;
  } catch {
    return { success: false, message: "Could not reach the server" };
  }
};
