# 🌤 Nimbus — Weather App

A sleek, glassmorphism weather app powered by [OpenWeatherMap](https://openweathermap.org/).  
Built with vanilla HTML, CSS, and JavaScript — zero dependencies, zero build step.

---

## ✨ Features

- 🔍 Search weather by city name
- 📍 One-click current location detection
- 🌡 Temperature, feels-like, humidity, wind speed, visibility, pressure
- 🌅 Sunrise & sunset times (local to queried city)
- 🎨 Glassmorphism dark UI with animated background
- 📱 Fully responsive (mobile-first)
- ⚡ No frameworks, no build step

---

## 📁 Folder Structure

```
weather-app/
├── index.html          # App shell
├── css/
│   └── style.css       # All styles (glassmorphism, animations, responsive)
├── js/
│   ├── config.js       # ← PUT YOUR API KEY HERE
│   └── app.js          # Weather logic, API calls, DOM rendering
└── README.md
```

---

## 🚀 Running Locally

### 1. Get a free API key

1. Sign up at [openweathermap.org](https://home.openweathermap.org/users/sign_up)
2. Go to **API Keys** tab and copy your key
3. New keys activate within ~10 minutes

### 2. Add your key

Open `js/config.js` and replace the placeholder:

```js
const CONFIG = {
  API_KEY: "paste_your_key_here",   // ← here
  ...
};
```

### 3. Serve the app

**Option A — VS Code Live Server** (recommended)  
Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension → right-click `index.html` → **Open with Live Server**.

**Option B — Python**  
```bash
# Python 3
python -m http.server 8080
# then open http://localhost:8080
```

**Option C — Node.js**  
```bash
npx serve .
# then open the URL shown in terminal
```

> ⚠️ You **must** use a local server (not `file://`) because browsers block fetch requests on the `file://` protocol.

---

## ☁️ Deploying to Vercel

### Option 1 — Static deploy (simplest, key in client JS)

```bash
# install Vercel CLI
npm i -g vercel

# from the project root
vercel
```

Follow the prompts. Your app is live in ~30 seconds.

> ⚠️ The API key will be visible in browser DevTools. Fine for personal/demo use; for production see Option 2.

---

### Option 2 — Secure deploy with Vercel serverless function

1. Create `/api/weather.js`:

```js
// /api/weather.js  — Vercel serverless function
export default async function handler(req, res) {
  const { q, lat, lon } = req.query;
  const key = process.env.OWM_API_KEY;          // stored in Vercel dashboard
  const base = "https://api.openweathermap.org/data/2.5/weather";

  const query = q
    ? `q=${encodeURIComponent(q)}`
    : `lat=${lat}&lon=${lon}`;

  const upstream = await fetch(`${base}?${query}&units=metric&appid=${key}`);
  const data = await upstream.json();
  res.status(upstream.status).json(data);
}
```

2. In Vercel dashboard → **Settings → Environment Variables** → add `OWM_API_KEY`.

3. In `js/config.js`, change the base URL:
```js
BASE_URL: "/api",   // proxied through your own serverless function
```

---

## 🐙 GitHub Setup

```bash
git init
git add .
git commit -m "feat: initial Nimbus weather app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nimbus-weather.git
git push -u origin main
```

Then connect the repo to Vercel for automatic deploys on every push.

---

## 🔑 Environment Variables Reference

| Variable      | Where used        | Description             |
|---------------|-------------------|-------------------------|
| `OWM_API_KEY` | Vercel dashboard  | OpenWeatherMap API key (serverless deploy only) |

---

## 📄 License

MIT — free to use, modify, and deploy.
