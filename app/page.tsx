"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Providers from "@/components/Providers";
import {
  DEFAULT_PLACE,
  dayName,
  fetchWeather,
  searchPlaces,
  weatherLabel,
  windDirection,
  type Place,
} from "@/lib/weather";

function Dashboard() {
  const [place, setPlace] = useState<Place>(DEFAULT_PLACE);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Close suggestions when clicking outside the search box.
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const {
    data: weather,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["weather", place.latitude, place.longitude],
    queryFn: () => fetchWeather(place),
  });

  function onSearchChange(value: string) {
    setQuery(value);
    setSearchError("");
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (value.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchPlaces(value.trim());
        setSuggestions(results);
        setShowSuggestions(true);
        if (results.length === 0) setSearchError("No city found. Try another name.");
      } catch {
        setSearchError("Search failed. Check your connection and try again.");
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 400);
  }

  function pickPlace(p: Place) {
    setPlace(p);
    setQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
  }

  // Hourly chart for today: next 24 hours from the current hour.
  const hourlyToday = (() => {
    if (!weather) return [];
    const nowHour = new Date().getHours();
    const items: { time: string; temp: number; label: string; rain: number }[] = [];
    // hourly.time is local time (timezone=auto); find the index closest to now.
    const todayPrefix = weather.hourly.time[0]?.slice(0, 10) ?? "";
    weather.hourly.time.forEach((t, i) => {
      if (!t.startsWith(todayPrefix)) return;
      const hour = Number(t.slice(11, 13));
      if (hour < nowHour && items.length === 0 && weather.hourly.time.length > 24) {
        // Skip past hours of today only if there is a full day of data.
        if (i < 24) return;
      }
      items.push({
        time: `${hour}:00`,
        temp: Math.round(weather.hourly.temperature_2m[i]),
        label: weatherLabel(weather.hourly.weather_code[i]),
        rain: weather.hourly.precipitation_probability[i] ?? 0,
      });
    });
    return items.slice(0, 24);
  })();

  const maxHourTemp =
    hourlyToday.length > 0
      ? Math.max(...hourlyToday.map((h) => h.temp))
      : 0;
  const minHourTemp =
    hourlyToday.length > 0
      ? Math.min(...hourlyToday.map((h) => h.temp))
      : 0;

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-4 py-8 sm:px-6">
      {/* Header */}
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Weather Dashboard
        </p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
          What&apos;s the weather?
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Search any city for the current weather, the 7-day forecast and
          today&apos;s hourly temperatures. Data: Open-Meteo.
        </p>
      </header>

      {/* Search */}
      <div ref={searchBoxRef} className="relative">
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="Search a city — e.g. Dhaka, London, Tokyo…"
            aria-label="Search a city"
            className="w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-accent focus:outline-none"
          />
          <button
            type="button"
            onClick={() => pickPlace(DEFAULT_PLACE)}
            className="shrink-0 rounded-xl border border-line bg-panel px-4 py-3 text-sm font-medium text-zinc-200 hover:border-accent"
          >
            Dhaka
          </button>
        </div>
        {searching && (
          <p className="mt-2 text-xs text-zinc-500">Searching…</p>
        )}
        {searchError && !searching && (
          <p className="mt-2 text-xs text-red-400">{searchError}</p>
        )}
        {showSuggestions && suggestions.length > 0 && (
          <ul className="absolute z-10 mt-2 w-full overflow-hidden rounded-xl border border-line bg-panel shadow-xl">
            {suggestions.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => pickPlace(s)}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-zinc-800"
                >
                  <span className="font-medium">{s.name}</span>
                  <span className="text-zinc-400">
                    {" — "}
                    {[s.admin1, s.country].filter(Boolean).join(", ")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Loading / error states */}
      {isLoading && (
        <div className="mt-6 rounded-2xl border border-line bg-panel p-8 text-center">
          <p className="text-sm text-zinc-400">
            Loading weather for {place.name}…
          </p>
          <div className="mx-auto mt-4 h-2 w-48 animate-pulse rounded-full bg-zinc-800" />
        </div>
      )}

      {isError && (
        <div className="mt-6 rounded-2xl border border-red-900 bg-red-950/40 p-6">
          <p className="font-medium text-red-300">
            Couldn&apos;t load the weather.
          </p>
          <p className="mt-1 text-sm text-red-200/70">
            {(error as Error)?.message ??
              "Something went wrong. Please try again."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-black"
          >
            Try again
          </button>
        </div>
      )}

      {weather && !isLoading && (
        <>
          {/* Current weather */}
          <section className="mt-6 rounded-2xl border border-line bg-panel p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">
                  {place.name}
                  {place.country ? (
                    <span className="text-lg font-normal text-zinc-400">
                      {" — "}
                      {place.country}
                    </span>
                  ) : null}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {weatherLabel(weather.current.weather_code)}
                  {weather.current.is_day ? " · Daytime" : " · Night"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-5xl font-bold">
                  {Math.round(weather.current.temperature_2m)}°
                </p>
                <p className="mt-1 text-sm text-zinc-400">
                  Feels like{" "}
                  {Math.round(weather.current.apparent_temperature)}°C
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-ink p-4">
                <p className="text-xs uppercase tracking-wide text-zinc-500">
                  Humidity
                </p>
                <p className="mt-1 text-xl font-semibold">
                  {weather.current.relative_humidity_2m}%
                </p>
              </div>
              <div className="rounded-xl bg-ink p-4">
                <p className="text-xs uppercase tracking-wide text-zinc-500">
                  Wind
                </p>
                <p className="mt-1 text-xl font-semibold">
                  {Math.round(weather.current.wind_speed_10m)} km/h
                </p>
                <p className="text-xs text-zinc-500">
                  {windDirection(weather.current.wind_direction_10m)}
                </p>
              </div>
              <div className="rounded-xl bg-ink p-4">
                <p className="text-xs uppercase tracking-wide text-zinc-500">
                  Precipitation
                </p>
                <p className="mt-1 text-xl font-semibold">
                  {weather.current.precipitation} mm
                </p>
              </div>
              <div className="rounded-xl bg-ink p-4">
                <p className="text-xs uppercase tracking-wide text-zinc-500">
                  Today&apos;s range
                </p>
                <p className="mt-1 text-xl font-semibold">
                  {Math.round(weather.daily.temperature_2m_min[0])}° –{" "}
                  {Math.round(weather.daily.temperature_2m_max[0])}°
                </p>
              </div>
            </div>
          </section>

          {/* Hourly chart for today */}
          <section className="mt-6 rounded-2xl border border-line bg-panel p-6">
            <h3 className="text-lg font-semibold">Hourly — today</h3>
            <p className="mt-1 text-xs text-zinc-500">
              Temperature by hour. Scroll sideways to see the whole day.
            </p>
            {hourlyToday.length === 0 ? (
              <p className="mt-4 text-sm text-zinc-400">
                No hourly data available.
              </p>
            ) : (
              <div className="hourly-scroll mt-5 flex items-end gap-2 overflow-x-auto pb-2">
                {hourlyToday.map((h) => {
                  const span = Math.max(maxHourTemp - minHourTemp, 1);
                  const height = 24 + ((h.temp - minHourTemp) / span) * 72;
                  return (
                    <div
                      key={h.time}
                      className="flex w-11 shrink-0 flex-col items-center gap-1"
                      title={`${h.time} — ${h.temp}°C, ${h.label}, rain ${h.rain}%`}
                    >
                      <span className="text-xs font-medium">{h.temp}°</span>
                      <div
                        className="w-7 rounded-t-md bg-accent/80"
                        style={{ height: `${height}px` }}
                      />
                      <span className="text-[11px] text-zinc-500">
                        {h.time}
                      </span>
                      {h.rain > 0 && (
                        <span className="text-[10px] text-sky-400">
                          {h.rain}%
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 7-day forecast */}
          <section className="mt-6 rounded-2xl border border-line bg-panel p-6">
            <h3 className="text-lg font-semibold">7-day forecast</h3>
            <ul className="mt-4 divide-y divide-line">
              {weather.daily.time.map((date, i) => (
                <li
                  key={date}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="w-16 text-sm font-medium">
                    {dayName(date, i)}
                  </span>
                  <span className="flex-1 truncate text-sm text-zinc-400">
                    {weatherLabel(weather.daily.weather_code[i])}
                  </span>
                  {(weather.daily.precipitation_probability_max[i] ?? 0) >
                    0 && (
                    <span className="text-xs text-sky-400">
                      {weather.daily.precipitation_probability_max[i]}% rain
                    </span>
                  )}
                  <span className="text-sm font-semibold">
                    {Math.round(weather.daily.temperature_2m_min[i])}° –{" "}
                    {Math.round(weather.daily.temperature_2m_max[i])}°
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <footer className="mt-8 text-center text-xs text-zinc-600">
        Built by Shifat Hossain — Next.js, TypeScript, Tailwind CSS.
        Weather data: Open-Meteo (free, no key needed).
      </footer>
    </main>
  );
}

export default function Home() {
  return (
    <Providers>
      <Dashboard />
    </Providers>
  );
}
