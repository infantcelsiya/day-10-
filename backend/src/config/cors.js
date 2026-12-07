import { isIP } from "node:net";

const configuredOrigins = new Set(
  (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

export function isAllowedOrigin(origin) {
  if (!origin || configuredOrigins.has(origin)) return true;
  if (process.env.NODE_ENV === "production") return false;

  try {
    const url = new URL(origin);
    if (url.protocol !== "http:") return false;
    if (["localhost", "127.0.0.1"].includes(url.hostname)) return true;
    if (isIP(url.hostname) !== 4) return false;

    const [first, second] = url.hostname.split(".").map(Number);
    return first === 10 ||
      (first === 172 && second >= 16 && second <= 31) ||
      (first === 192 && second === 168);
  } catch {
    return false;
  }
}

export const corsOptions = {
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) return callback(null, true);
    callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true
};
