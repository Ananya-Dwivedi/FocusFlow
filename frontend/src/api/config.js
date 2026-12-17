const rawApiUrl = import.meta.env.VITE_API_URL?.trim();

export const API_URL = (rawApiUrl || "http://localhost:5000/api").replace(
  /\/+$/,
  "",
);
