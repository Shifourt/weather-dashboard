# Weather Dashboard — by Shifat Hossain

Search any city and see the current weather, the 7-day forecast and
today's hourly temperatures. Built with Next.js 14, TypeScript and
Tailwind CSS. Weather data comes from the free
[Open-Meteo](https://open-meteo.com/) API — no API key needed.

🔗 **Live demo:** https://weather-dashboard-pi-lac.vercel.app/

## Features

- **City search** — type any city name, pick from live suggestions
  (Open-Meteo geocoding API)
- **Current weather** — temperature, feels-like, humidity, wind speed
  and direction, precipitation, today's high / low
- **Hourly chart for today** — temperature bars by hour, with rain
  chance, scrollable on small screens
- **7-day forecast** — daily high / low, condition, rain chance
- **Default city** — Dhaka, Bangladesh loads first
- **Loading and error states** — clear messages and a retry button
  when the network or API fails
- **Responsive** — works on phone and desktop; dark theme

## Tech

- Next.js 14 (App Router), React 18, TypeScript
- Tailwind CSS
- TanStack Query (data fetching + caching)

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Build it

```bash
npm run build
npm start
```

## Data

- Forecast: `https://api.open-meteo.com/v1/forecast`
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- No API key, no account, no env vars needed.

---

Built by [Shifat Hossain](https://github.com/Shifourt) ·
[Portfolio](https://shifathossain.vercel.app) ·
[LinkedIn](https://www.linkedin.com/in/shifathere/)
