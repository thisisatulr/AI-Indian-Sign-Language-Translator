import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

/**
 * Shared axios instance. The backend base URL is provided at build time via
 * VITE_API_URL and is never hardcoded.
 */
export const client = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

export const isApiConfigured = () => Boolean(API_URL);

/**
 * Send a single webcam frame (base64 data URL) for sign prediction.
 * @param {string} image base64 data URL
 * @returns {Promise<{label: string, confidence: number, alternatives?: {label: string, confidence: number}[]}>}
 */
export async function predictSign(image, options = {}) {
  const { data } = await client.post("/predict", { image }, options);
  return data;
}

/** Fetch stored prediction history. */
export async function fetchHistory(params = {}) {
  const { data } = await client.get("/history", { params });
  return data;
}

/** Delete the stored prediction history. */
export async function clearHistory() {
  const { data } = await client.delete("/history");
  return data;
}

/** Persist a completed sentence built from predictions. */
export async function saveSentence(sentence) {
  const { data } = await client.post("/sentences", { sentence });
  return data;
}

export default client;
