import axios from 'axios';
import NodeCache from 'node-cache';

const weatherCache = new NodeCache({ stdTTL: 1800 });

export const getAreaWeather = async (area) => {
  if (!area) return { available: false, message: 'Forecast unavailable' };

  const key = area.trim().toLowerCase();
  const cached = weatherCache.get(key);
  if (cached) return cached;

  try {
    let geoRes = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: { name: area.trim(), count: 1, language: 'en', format: 'json' },
      timeout: 10000,
    });

    let place = geoRes.data.results?.[0];

    // Fallback: agar "Area, City" format ho to sirf City se search kare
    if (!place && area.includes(',')) {
      const city = area.split(',').pop().trim();
      geoRes = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: { name: city, count: 1, language: 'en', format: 'json' },
        timeout: 10000,
      });
      place = geoRes.data.results?.[0];
    }

    if (!place) return { available: false, message: 'Forecast unavailable' };

    const forecastRes = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: place.latitude,
        longitude: place.longitude,
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        timezone: 'auto',
        forecast_days: 7,
      },
      timeout: 10000,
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
      limitations: '7-day area forecast via Open-Meteo; farm-level microclimate may vary.',
    };

    weatherCache.set(key, result);
    return result;
  } catch (err) {
    console.error('Weather error:', err.message);
    return { available: false, message: 'Forecast unavailable' };
  }
};