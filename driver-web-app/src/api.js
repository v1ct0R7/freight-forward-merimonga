const backendUrl = import.meta.env.VITE_DRIVER_BACKEND_URL || "http://localhost:4002";

const TOKEN_KEY = "driverToken";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// every backend call goes through here, it always returns { success, message, ...data }
export const call = async (path, body = {}) => {
    try {
        const response = await fetch(`${backendUrl}/api/driver${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", token: getToken() || "" },
            body: JSON.stringify(body),
        });
        return await response.json();
    } catch {
        return { success: false, message: "Nuk u lidh dot me serverin" };
    }
};
