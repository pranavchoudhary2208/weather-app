/**
 * config.js — Nimbus Weather App
 * ─────────────────────────────────────────────────────────────
 * Replace the placeholder below with your free API key from:
 *   https://openweathermap.org/api
 *
 * Steps:
 *   1. Sign up / log in at https://home.openweathermap.org/users/sign_up
 *   2. Go to API Keys tab → copy your key
 *   3. Paste it below (replace "YOUR_API_KEY_HERE")
 *
 * ⚠️  SECURITY NOTE:
 *   This key is embedded in client-side JS and is visible in the
 *   browser. For production, proxy requests through a backend so
 *   the key never leaves your server.
 *   For a Vercel deployment, store it as an environment variable
 *   and call your own /api/weather serverless function instead.
 * ─────────────────────────────────────────────────────────────
 */

const CONFIG = {
  API_KEY: "ff4963d2d2d52f3ddeaea20d7cea735c",         // ← paste your key here
  BASE_URL: "https://api.openweathermap.org/data/2.5",
  UNITS: "metric",                       // "metric" = °C | "imperial" = °F
};
