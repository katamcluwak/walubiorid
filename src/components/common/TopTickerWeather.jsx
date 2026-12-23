import React, { useState, useEffect, useCallback } from 'react';
import {
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudLightning,
  MapPin,
  RefreshCw
} from 'lucide-react';
import { fetchWeatherApi } from '../../services/api';

const CACHE_KEY = 'walubi_user_weather_cache';
const CACHE_DURATION = 15 * 60 * 1000; // 15 menit

function getWeatherInfo(code) {
  const c = Number(code);
  if (c === 0) return { label: 'Cerah', IconComponent: Sun, color: 'text-amber-400' };
  if (c === 1 || c === 2) return { label: 'Cerah Berawan', IconComponent: CloudSun, color: 'text-amber-300' };
  if (c === 3) return { label: 'Berawan', IconComponent: Cloud, color: 'text-sky-300' };
  if (c === 45 || c === 48) return { label: 'Berkabut', IconComponent: Cloud, color: 'text-gray-300' };
  if (c >= 51 && c <= 55) return { label: 'Gerimis', IconComponent: CloudRain, color: 'text-blue-300' };
  if (c >= 61 && c <= 65) return { label: 'Hujan', IconComponent: CloudRain, color: 'text-blue-400' };
  if (c >= 80 && c <= 82) return { label: 'Hujan Lokal', IconComponent: CloudRain, color: 'text-cyan-400' };
  if (c >= 95) return { label: 'Hujan Petir', IconComponent: CloudLightning, color: 'text-amber-400' };
  return { label: 'Cerah Berawan', IconComponent: CloudSun, color: 'text-amber-300' };
}

export default function TopTickerWeather() {
  const [weatherData, setWeatherData] = useState(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.timestamp && Date.now() - parsed.timestamp < CACHE_DURATION) {
          return parsed.data;
        }
      }
    } catch {
      // Fallback
    }
    return {
      city: 'Jakarta',
      region: 'DKI Jakarta',
      temperature: 28,
      weatherCode: 2,
      isInitial: true
    };
  });

  const [isLoading, setIsLoading] = useState(false);

  // Client-side fallback if backend API is not available
  const fetchClientDirect = useCallback(async () => {
    try {
      const geoRes = await fetch('https://ipwho.is/', { signal: AbortSignal.timeout(4000) });
      const geo = await geoRes.json();
      const city = geo.city || 'Jakarta';
      const region = geo.region || '';
      const lat = geo.latitude || -6.2088;
      const lon = geo.longitude || 106.8456;

      const wRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`,
        { signal: AbortSignal.timeout(4000) }
      );
      const wData = await wRes.json();
      const temp = wData?.current?.temperature_2m != null ? Math.round(wData.current.temperature_2m) : 28;
      const code = wData?.current?.weather_code != null ? wData.current.weather_code : 2;

      return {
        city,
        region,
        temperature: temp,
        weatherCode: code,
        ip: geo.ip || ''
      };
    } catch (e) {
      return null;
    }
  }, []);

  const loadWeather = useCallback(async (force = false) => {
    if (!force) {
      try {
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.timestamp && Date.now() - parsed.timestamp < CACHE_DURATION) {
            setWeatherData(parsed.data);
            return;
          }
        }
      } catch {
        // Continue
      }
    }

    setIsLoading(true);
    try {
      // 1. Try internal backend endpoint first
      let result = await fetchWeatherApi();

      // 2. If backend endpoint returned null, try direct client call
      if (!result) {
        result = await fetchClientDirect();
      }

      if (result) {
        setWeatherData(result);
        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data: result, timestamp: Date.now() })
          );
        } catch {
          // sessionStorage quota safe
        }
      }
    } catch (err) {
      console.warn('[TopTickerWeather] Could not refresh weather:', err);
    } finally {
      setIsLoading(false);
    }
  }, [fetchClientDirect]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  const { label, IconComponent, color } = getWeatherInfo(weatherData.weatherCode);

  return (
    <div
      onClick={() => loadWeather(true)}
      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white text-[11px] font-medium shrink-0 transition-all cursor-pointer group shadow-2xs select-none"
      title={`Wilayah: ${weatherData.city}${weatherData.region ? ', ' + weatherData.region : ''} (Terdeteksi via IP) • Suhu: ${weatherData.temperature}°C (${label}) • Klik untuk memperbarui cuaca`}
    >
      {/* Weather Icon with glowing color */}
      <span className={`transition-transform group-hover:scale-110 ${color}`}>
        {isLoading ? (
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
        ) : (
          <IconComponent className="w-3.5 h-3.5" />
        )}
      </span>

      {/* City Name */}
      <span className="font-bold text-gray-100 group-hover:text-amber-300 transition-colors flex items-center gap-0.5">
        <MapPin className="w-2.5 h-2.5 text-red-400/80 -mr-0.5" />
        <span>{weatherData.city}</span>
      </span>

      {/* Temperature in Celsius */}
      <span className="font-extrabold text-amber-400 text-xs">
        {weatherData.temperature}°C
      </span>

      {/* Condition Description */}
      <span className="hidden lg:inline text-gray-400 text-[10px] font-normal border-l border-white/10 pl-1.5">
        {label}
      </span>
    </div>
  );
}
