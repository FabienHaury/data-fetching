import { useEffect, useState } from 'react';
import { CITIES } from './data/cities';
import { fetchDailyTemperatures } from './services/weatherService';
import { aggregateWeeklyTemperatures } from './utils/aggregateWeeklyTemperatures';
import Heatmap from './components/Heatmap/Heatmap';
import './App.css';

const EMPTY_WEATHER_DATA = aggregateWeeklyTemperatures([], CITIES);

function explainFetchError(message) {
  const match = String(message).match(/HTTP\\s+(\\d{3})/i);

  if (match) {
    const status = Number(match[1]);
    if (status === 429) {
      return 'Too many requests: the weather service is temporarily limiting requests. Wait a few minutes, then refresh the page.';
    }
    if (status >= 500) {
      return 'The weather service is temporarily unavailable (server error). Wait a little, then refresh the page.';
    }
    if (status >= 400) {
      return 'The weather service rejected the request (client error). Refresh the page; if it keeps happening, the request may need to be checked.';
    }
  }

  if (/failed to fetch|network|load failed|fetch failed/i.test(String(message))) {
    return 'Network connection problem: check your internet connection, then refresh the page.';
  }

  if (/invalid daily data/i.test(String(message))) {
    return 'The weather service returned data in an unexpected format. Try refreshing the page later.';
  }

  return 'The city data could not be retrieved. Try refreshing the page in a moment.';
}

export default function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({ loaded: 0, total: CITIES.filter(city => !['North Tropic', 'South Tropic', 'Equator'].includes(city.name)).length });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const loadedCities = [];
        const cityErrors = [];

        const publishPartialData = () => {
          if (!active) return;
          const weeklyResult = aggregateWeeklyTemperatures(loadedCities, CITIES);
          setWeatherData({
            ...weeklyResult,
            errors: [...cityErrors],
            apiMetadata: {
              year: 2025,
              requestedCities: progress.total,
              successfulCities: loadedCities.length,
              failedCities: cityErrors.length
            }
          });
        };

        const dailyResult = await fetchDailyTemperatures(CITIES, {
          signal: controller.signal,
          onCityLoaded: cityData => {
            loadedCities.push(cityData);
            setProgress(current => ({ ...current, loaded: current.loaded + 1 }));
            publishPartialData();
          },
          onCityError: cityError => {
            cityErrors.push(cityError);
            setProgress(current => ({ ...current, loaded: current.loaded + 1 }));
            publishPartialData();
          }
        });

        if (!active) return;

        if (dailyResult.data.length === 0) {
          throw new Error('No city returned weather data.');
        }

        // Publish the final metadata and any final error state.
        const weeklyResult = aggregateWeeklyTemperatures(dailyResult.data, CITIES);
        setWeatherData({
          ...weeklyResult,
          errors: dailyResult.errors,
          apiMetadata: dailyResult.metadata
        });
      } catch (err) {
        if (active && err.name !== 'AbortError') {
          setError(err.message || 'An unexpected error occurred.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <p className="app-eyebrow">OPEN-METEO ARCHIVE · 2025</p>
          <h1>Global temperature atlas</h1>
          <p className="app-subtitle">
            Weekly evolution of mean temperatures across both hemispheres.
          </p>
        </div>
      </header>

      {loading && (
        <section className="app-loading-banner" aria-live="polite">
          <span className="app-spinner" />
          <p>Fetching weather data… {progress.loaded}/{progress.total} cities processed</p>
        </section>
      )}

      {error && (
        <section className="app-error" role="alert">
          <strong>Unable to load data</strong>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </section>
      )}

      {weatherData?.errors?.length > 0 && (
        <details className="app-warnings" open>
          <summary>
            {weatherData.errors.length} city/cities could not be retrieved
          </summary>
          <div className="app-warnings__help">
            <p>
              Some cities could not be loaded. Please refresh the page to try again.
              If the problem persists, wait a few minutes before refreshing.
            </p>
            <p>
              The error code helps identify the cause. For example, <code>HTTP 429</code>
              means too many requests were sent in a short time, so the weather service
              temporarily limits access.
            </p>
            <button type="button" onClick={() => window.location.reload()}>
              Refresh page
            </button>
          </div>
          <ul>
            {weatherData.errors.map(item => (
              <li key={item.city}>
                <strong>{item.city}:</strong> {item.error}
                <span className="app-warnings__explanation">
                  {explainFetchError(item.error)}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <Heatmap data={weatherData || EMPTY_WEATHER_DATA} loading={loading} />

      <footer className="app-footer">
        <span>Data: Open-Meteo Archive API · Daily mean temperature at 2 m · °C</span>
        <span>
          Fabien Haury 2026 for{' '}
          <a
            href="https://www.react-graph-gallery.com/react-d3-dataviz-course"
            target="_blank"
            rel="noopener noreferrer"
          >
            react-d3-dataviz-course
          </a>
        </span>
      </footer>
    </main>
  );
}
