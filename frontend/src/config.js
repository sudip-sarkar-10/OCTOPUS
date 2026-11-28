export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? "http://`${API_BASE_URL}/api/...`"
    : "https://octopus-six-azure.vercel.app");