import { EXCLUDED_CITIES } from '../data/cities';

const API_URL = 'https://archive-api.open-meteo.com/v1/archive';
const START_DATE = '2025-01-01';
const END_DATE = '2025-12-31';
const REQUEST_DELAY_MS = 350;

function waitBeforeNextRequest(signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const error = new Error('The request was aborted.');
      error.name = 'AbortError';
      reject(error);
      return;
    }

    const timeoutId = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      resolve();
    }, REQUEST_DELAY_MS);

    function handleAbort() {
      clearTimeout(timeoutId);
      signal?.removeEventListener('abort', handleAbort);
      const error = new Error('The request was aborted.');
      error.name = 'AbortError';
      reject(error);
    }

    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}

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

export async function fetchDailyTemperatures(cities, { signal, onCityLoaded, onCityError } = {}) {
  const requestedCities = cities.filter(
    city => !EXCLUDED_CITIES.includes(city.name)
  );

  // Fetch cities sequentially with a short pause between requests instead of
  // sending all requests at once. This helps avoid API rate limits (HTTP 429).
  const results = [];
  for (let index = 0; index < requestedCities.length; index += 1) {
    if (signal?.aborted) break;

    if (index > 0) {
      try {
        await waitBeforeNextRequest(signal);
      } catch (error) {
        if (error?.name === 'AbortError') break;
        throw error;
      }
    }

    try {
      const value = await fetchCityTemperature(requestedCities[index], signal);
      results.push({ status: 'fulfilled', value });
      onCityLoaded?.(value, index + 1, requestedCities.length);
    } catch (reason) {
      results.push({ status: 'rejected', reason });
      if (reason?.name !== 'AbortError') {
        onCityError?.({
          city: requestedCities[index].name,
          error: reason?.message ?? 'Unknown error'
        }, index + 1, requestedCities.length);
      }
      if (reason?.name === 'AbortError') break;
    }
  }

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
