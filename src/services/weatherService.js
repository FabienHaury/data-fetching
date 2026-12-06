import { EXCLUDED_CITIES } from '../data/cities';

const API_URL = 'https://archive-api.open-meteo.com/v1/archive';
const START_DATE = '2025-01-01';
const END_DATE = '2025-12-31';

async function fetchCityTemperature(city, signal) {
  const params = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    start_date: START_DATE,
    end_date: END_DATE,
    daily: 'temperature_2m_mean',
    timezone: 'auto',
    temperature_unit: 'celsius'
  });

  const response = await fetch(`${API_URL}?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`${city.name}: HTTP ${response.status}`);
  }

  const data = await response.json();
  const dates = data.daily?.time;
  const temperatures = data.daily?.temperature_2m_mean;

  if (!Array.isArray(dates) || !Array.isArray(temperatures)) {
    throw new Error(`Invalid daily data for ${city.name}`);
  }

  return {
    city: city.name,
    latitude: city.lat,
    longitude: city.lon,
    daily: dates.map((date, index) => ({
      date,
      temperature: temperatures[index]
    }))
  };
}

export async function fetchDailyTemperatures(cities, { signal } = {}) {
  const requestedCities = cities.filter(
    city => !EXCLUDED_CITIES.includes(city.name)
  );

  const results = await Promise.allSettled(
    requestedCities.map(city => fetchCityTemperature(city, signal))
  );

  const data = [];
  const errors = [];

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      data.push(result.value);
    } else if (result.reason?.name !== 'AbortError') {
      errors.push({
        city: requestedCities[index].name,
        error: result.reason?.message ?? 'Unknown error'
      });
    }
  });

  return {
    data,
    errors,
    metadata: {
      year: 2025,
      requestedCities: requestedCities.length,
      successfulCities: data.length,
      failedCities: errors.length,
      totalDailyObservations: data.reduce(
        (total, city) => total + city.daily.length, 0
      )
    }
  };
}
