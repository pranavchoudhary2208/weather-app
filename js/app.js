/**
 * app.js — Nimbus Weather App
 * ─────────────────────────────────────────────────────────────
 * Handles:
 *   • City search via OpenWeatherMap "Current Weather" endpoint
 *   • Geolocation-based lookup (navigator.geolocation)
 *   • DOM rendering of weather data
 *   • UI state management (loading / error / success)
 *   • Enter-key shortcut for search
 * ─────────────────────────────────────────────────────────────
 */

/* ─── DOM references ─────────────────────────────────────── */
const cityInput    = document.getElementById("cityInput");
const searchBtn    = document.getElementById("searchBtn");
const locationBtn  = document.getElementById("locationBtn");
const loadingState = document.getElementById("loadingState");
const errorState   = document.getElementById("errorState");
const errorMsg     = document.getElementById("errorMsg");
const weatherCard  = document.getElementById("weatherCard");
const heroPrompt   = document.getElementById("heroPrompt");

/* ─── Output fields ──────────────────────────────────────── */
const elCityName   = document.getElementById("cityName");
const elCountry    = document.getElementById("countryCode");
const elDateTime   = document.getElementById("dateTime");
const elTempValue  = document.getElementById("tempValue");
const elFeelsLike  = document.getElementById("feelsLike");
const elWeatherIcon= document.getElementById("weatherIcon");
const elWeatherDesc= document.getElementById("weatherDesc");
const elHumidity   = document.getElementById("humidity");
const elWindSpeed  = document.getElementById("windSpeed");
const elVisibility = document.getElementById("visibility");
const elPressure   = document.getElementById("pressure");
const elSunrise    = document.getElementById("sunrise");
const elSunset     = document.getElementById("sunset");

/* ─── State helpers ──────────────────────────────────────── */

/** Show/hide elements by toggling the "hidden" class */
function setVisible(el, visible) {
  el.classList.toggle("hidden", !visible);
}

/** Transition to a given UI state: "loading" | "error" | "weather" | "idle" */
function setState(state, message = "") {
  setVisible(loadingState, state === "loading");
  setVisible(errorState,   state === "error");
  setVisible(weatherCard,  state === "weather");
  setVisible(heroPrompt,   state === "idle");

  if (state === "error") {
    errorMsg.textContent = message || "Something went wrong.";
  }
  if (state === "weather") {
    // Trigger entrance animation by re-adding animation class
    weatherCard.classList.remove("card-enter");
    void weatherCard.offsetWidth; // reflow
    weatherCard.classList.add("card-enter");
  }
}

/* ─── API calls ──────────────────────────────────────────── */

/**
 * Fetch weather from OpenWeatherMap by city name
 * @param {string} city
 */
async function fetchWeatherByCity(city) {
  if (!city.trim()) return;
  setState("loading");
  try {
    const url = `${CONFIG.BASE_URL}/weather?q=${encodeURIComponent(city)}&units=${CONFIG.UNITS}&appid=${CONFIG.API_KEY}`;
    const res  = await fetch(url);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
    const data = await res.json();
    renderWeather(data);
  } catch (e) {
    handleError(e);
  }
}

/**
 * Fetch weather from OpenWeatherMap by lat/lon
 * @param {number} lat
 * @param {number} lon
 */
async function fetchWeatherByCoords(lat, lon) {
  setState("loading");
  try {
    const url = `${CONFIG.BASE_URL}/weather?lat=${lat}&lon=${lon}&units=${CONFIG.UNITS}&appid=${CONFIG.API_KEY}`;
    const res  = await fetch(url);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
    const data = await res.json();
    renderWeather(data);
  } catch (e) {
    handleError(e);
  }
}

/* ─── Rendering ──────────────────────────────────────────── */

/**
 * Populate all weather DOM fields from API response
 * @param {object} data  Raw OpenWeatherMap API response
 */
function renderWeather(data) {
  // Location
  elCityName.textContent  = data.name;
  elCountry.textContent   = data.sys?.country ?? "";
  elDateTime.textContent  = formatDateTime(new Date());

  // Temperature
  elTempValue.textContent  = Math.round(data.main.temp);
  elFeelsLike.textContent  = Math.round(data.main.feels_like);

  // Description + icon
  const weather = data.weather?.[0] ?? {};
  elWeatherDesc.textContent = capitalise(weather.description ?? "—");
  elWeatherIcon.src = weather.icon
    ? `https://openweathermap.org/img/wn/${weather.icon}@2x.png`
    : "";
  elWeatherIcon.alt = weather.description ?? "weather icon";

  // Stats
  elHumidity.textContent  = `${data.main.humidity}%`;
  elWindSpeed.textContent = `${(data.wind?.speed ?? 0).toFixed(1)} m/s`;
  elVisibility.textContent= data.visibility != null
    ? `${(data.visibility / 1000).toFixed(1)} km`
    : "N/A";
  elPressure.textContent  = `${data.main.pressure} hPa`;

  // Sunrise / sunset (UNIX timestamps in seconds, UTC offset in seconds)
  const offset = data.timezone ?? 0;
  elSunrise.textContent = unixToLocalTime(data.sys.sunrise, offset);
  elSunset.textContent  = unixToLocalTime(data.sys.sunset,  offset);

  // Show the card
  setState("weather");
}

/* ─── Error handling ─────────────────────────────────────── */

/**
 * Map API / network errors to friendly messages
 * @param {Error} e
 */
function handleError(e) {
  console.error("[Nimbus]", e);

  // No API key provided
  if (CONFIG.API_KEY === "YOUR_API_KEY_HERE") {
    setState("error", "No API key found. Add yours to js/config.js.");
    return;
  }

  const msg = e.message?.toLowerCase() ?? "";
  if (msg.includes("401"))          setState("error", "Invalid API key. Check js/config.js.");
  else if (msg.includes("404") || msg.includes("city not found"))
                                    setState("error", "City not found. Double-check the spelling.");
  else if (msg.includes("429"))     setState("error", "Too many requests. Try again in a minute.");
  else if (!navigator.onLine)       setState("error", "No internet connection.");
  else                              setState("error", `Error: ${e.message}`);
}

/* ─── Geolocation ────────────────────────────────────────── */

function requestLocation() {
  if (!navigator.geolocation) {
    setState("error", "Geolocation is not supported by your browser.");
    return;
  }
  setState("loading");
  navigator.geolocation.getCurrentPosition(
    (pos) => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
    (err) => {
      if (err.code === err.PERMISSION_DENIED) {
        setState("error", "Location access denied. Search by city instead.");
      } else {
        setState("error", "Unable to retrieve your location.");
      }
    },
    { timeout: 10000 }
  );
}

/* ─── Utility helpers ────────────────────────────────────── */

/** Format a Date object to a readable string */
function formatDateTime(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month:   "long",
    day:     "numeric",
    year:    "numeric",
  });
}

/**
 * Convert UNIX timestamp + timezone offset to HH:MM AM/PM
 * @param {number} unixSecs   UNIX timestamp in seconds
 * @param {number} offsetSecs UTC offset in seconds
 */
function unixToLocalTime(unixSecs, offsetSecs) {
  if (!unixSecs) return "N/A";
  const ms   = (unixSecs + offsetSecs) * 1000;
  const date = new Date(ms);
  // getUTCHours/Minutes because we've already applied offset
  const h    = date.getUTCHours();
  const m    = String(date.getUTCMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${m} ${ampm}`;
}

/** Capitalise first letter of each word */
function capitalise(str) {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}

/* ─── Event listeners ────────────────────────────────────── */

searchBtn.addEventListener("click", () => {
  fetchWeatherByCity(cityInput.value);
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") fetchWeatherByCity(cityInput.value);
});

locationBtn.addEventListener("click", requestLocation);

/* ─── Init ───────────────────────────────────────────────── */
setState("idle");
