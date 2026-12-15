import axios from 'axios';
import NodeCache from 'node-cache';

const weatherCache = new NodeCache({ stdTTL: 1800 });

const SINDH_LOCATIONS = {
  hyderabad: { name: 'Hyderabad', lat: 25.396, lon: 68.3578 },
  latifabad: { name: 'Latifabad, Hyderabad', lat: 25.367, lon: 68.353 },
  qasimabad: { name: 'Qasimabad, Hyderabad', lat: 25.3969, lon: 68.3324 },
  jamshoro: { name: 'Jamshoro', lat: 25.4304, lon: 68.2809 },
  kotri: { name: 'Kotri', lat: 25.3657, lon: 68.3083 },
  matiari: { name: 'Matiari', lat: 25.5971, lon: 68.4467 },
  hala: { name: 'Hala', lat: 25.8146, lon: 68.422 },
  'tando allahyar': { name: 'Tando Allahyar', lat: 25.4605, lon: 68.719 },
  'tando muhammad khan': { name: 'Tando Muhammad Khan', lat: 25.1239, lon: 68.5367 },
  'tando adam': { name: 'Tando Adam', lat: 25.7681, lon: 68.6619 },
  mirpurkhas: { name: 'Mirpurkhas', lat: 25.5276, lon: 69.0159 },
  umerkot: { name: 'Umerkot', lat: 25.3616, lon: 69.7362 },
  mithi: { name: 'Mithi (Tharparkar)', lat: 24.737, lon: 69.7971 },
  badin: { name: 'Badin', lat: 24.6558, lon: 68.8384 },
  thatta: { name: 'Thatta', lat: 24.7461, lon: 67.9243 },
  sujawal: { name: 'Sujawal', lat: 24.602, lon: 68.0715 },
  sanghar: { name: 'Sanghar', lat: 26.0466, lon: 68.9481 },
  shahdadpur: { name: 'Shahdadpur', lat: 25.9253, lon: 68.6228 },
  nawabshah: { name: 'Nawabshah', lat: 26.2442, lon: 68.41 },
  'naushero feroze': { name: 'Naushero Feroze', lat: 26.8401, lon: 68.1227 },
  moro: { name: 'Moro', lat: 26.6632, lon: 68.0002 },
  dadu: { name: 'Dadu', lat: 26.7319, lon: 67.775 },
  khairpur: { name: 'Khairpur', lat: 27.5295, lon: 68.7592 },
  sukkur: { name: 'Sukkur', lat: 27.7052, lon: 68.8574 },
  rohri: { name: 'Rohri', lat: 27.692, lon: 68.895 },
  ghotki: { name: 'Ghotki', lat: 28.006, lon: 69.3161 },
  shikarpur: { name: 'Shikarpur', lat: 27.9571, lon: 68.6379 },
  jacobabad: { name: 'Jacobabad', lat: 28.281, lon: 68.4388 },
  kandhkot: { name: 'Kandhkot', lat: 28.2439, lon: 69.1824 },
  larkana: { name: 'Larkana', lat: 27.559, lon: 68.212 },
  karachi: { name: 'Karachi', lat: 24.8607, lon: 67.0011 },
};

export const getAreaWeather = async (area) => {
  if (!area) return { available: false, message: 'Forecast unavailable' };

  const cleanArea = area.trim();
  const key = cleanArea.toLowerCase();
  const cached = weatherCache.get(key);
  if (cached) return cached;

  // 1. Try Open-Meteo (Sindh only)
  try {
    let place = SINDH_LOCATIONS[key];

    if (!place) {
      const searchName = cleanArea.includes(',') ? cleanArea.split(',')[0].trim() : cleanArea;
      const geoRes = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: {
          name: searchName,
          count: 10,
          language: 'en',
          format: 'json',
          countryCode: 'PK',
        },
        timeout: 8000,
      });

      const sindhMatch = (geoRes.data.results || []).find(
        (r) => r.admin1 && r.admin1.toLowerCase().includes('sindh')
      );

      if (sindhMatch) {
        place = { name: sindhMatch.name, lat: sindhMatch.latitude, lon: sindhMatch.longitude };
      }
    }

    if (place) {
      const forecastRes = await axios.get('https://api.open-meteo.com/v1/forecast', {
        params: {
          latitude: place.lat,
          longitude: place.lon,
          daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
          timezone: 'Asia/Karachi',
          forecast_days: 7,
        },
        timeout: 8000,
      });

      const d = forecastRes.data.daily;
      const days = d.time.map((date, idx) => ({
        date,
        tempMax: d.temperature_2m_max[idx],
        tempMin: d.temperature_2m_min[idx],
        rainChance: d.precipitation_probability_max[idx],
      }));

      const result = {
        available: true,
        area: place.name,
        days,
        fetchedAt: new Date().toISOString(),
        limitations: '7-day Sindh area forecast via Open-Meteo; farm-level microclimate may vary.',
      };
      weatherCache.set(key, result);
      return result;
    }
  } catch (err) {
    console.error('Open-Meteo error:', err.message);
  }

  // 2. Fallback: wttr.in (Sindh, Pakistan only)
  try {
    const query = encodeURIComponent(`${cleanArea}, Sindh, Pakistan`);
    const wttrRes = await axios.get(`https://wttr.in/${query}?format=j1`, {
      timeout: 10000,
      headers: { 'User-Agent': 'GleanGrid/1.0' },
    });

    const weather = wttrRes.data?.weather || [];
    if (weather.length > 0) {
      const days = weather.map((w) => ({
        date: w.date,
        tempMax: Number(w.maxtempC),
        tempMin: Number(w.mintempC),
        rainChance: Math.max(...(w.hourly || []).map((h) => Number(h.chanceofrain || 0)), 0),
      }));

      const result = {
        available: true,
        area: cleanArea,
        days,
        fetchedAt: new Date().toISOString(),
        limitations: 'Sindh area forecast via wttr.in fallback; farm-level microclimate may vary.',
      };
      weatherCache.set(key, result);
      return result;
    }
  } catch (err) {
    console.error('Fallback weather error:', err.message);
  }

  return { available: false, message: 'Forecast unavailable' };
};