import { useMemo, useState } from 'react';
import { CITIES } from './cities';
import { END_YEAR, START_YEAR } from './api';
import { buildSummary, compareDecades, linearTrend, monthlyStats, MONTHS } from './climate';
import { useClimate, type Demo } from './useClimate';
import Controls from './components/Controls';
import DemoControls from './components/DemoControls';
import { ErrorView, LoadingView } from './components/States';
import Summary from './components/Summary';
import { HotDaysChart, TrendChart } from './components/Charts';
import DataTable from './components/DataTable';
import Limits from './components/Limits';

const DEFAULT_THRESHOLD = 35;

export default function App() {
  const [cityId, setCityId] = useState(CITIES[0].id);
  const [month, setMonth] = useState(7);
  const [thresholdText, setThresholdText] = useState(String(DEFAULT_THRESHOLD));

  const city = CITIES.find(c => c.id === cityId) ?? CITIES[0];
  const { state, reload } = useClimate(city);

  const parsed = Number(thresholdText);
  const thresholdValid = thresholdText.trim() !== '' && Number.isFinite(parsed) && parsed >= 20 && parsed <= 50;
  const threshold = thresholdValid ? parsed : DEFAULT_THRESHOLD;
  const thresholdError = thresholdValid ? null : `Enter a number from 20 to 50. Showing ${DEFAULT_THRESHOLD} °C for now.`;

  // Changing month or threshold only recalculates, because the daily data is already loaded
  const result = useMemo(() => {
    if (state.status !== 'success') return null;
    const stats = monthlyStats(state.data, month, threshold);
    const trend = linearTrend(
      stats.filter(s => s.mean !== null).map(s => ({ x: s.year, y: s.mean as number }))
    );
    return {
      stats,
      trend,
      comparison: compareDecades(stats),
      summary: buildSummary(city.name, month, stats, trend),
    };
  }, [state, month, threshold, city.name]);

  const status =
    state.status === 'loading' ? `Loading temperature data for ${city.name}.`
    : state.status === 'error' ? `Could not load data. ${state.title}.`
    : `Showing ${MONTHS[month - 1]} temperatures for ${city.name}.`;

  return (
    <main>
      <header>
        <h1>Is it getting warmer?</h1>
        <p className="lede">
          Pick a Moroccan city and a month to see how its average temperature has changed
          from {START_YEAR} to {END_YEAR}.
        </p>
      </header>

      <Controls
        cityId={cityId}
        month={month}
        thresholdText={thresholdText}
        thresholdError={thresholdError}
        onCity={setCityId}
        onMonth={setMonth}
        onThreshold={setThresholdText}
      />
      <DemoControls onDemo={(d: Demo) => reload(d)} />

      <p className="vh" role="status">{status}</p>

      <section aria-labelledby="results-title" aria-busy={state.status === 'loading'}>
        <h2 id="results-title" className="vh">Results for {city.name}, {MONTHS[month - 1]}</h2>
        {state.status === 'loading' && <LoadingView cityName={state.cityName} />}
        {state.status === 'error' && (
          <ErrorView title={state.title} message={state.message} onRetry={() => reload(null)} />
        )}
        {result && (
          <>
            <Summary lines={result.summary} comparison={result.comparison} />
            <TrendChart
              stats={result.stats}
              trend={result.trend}
              title={`Average ${MONTHS[month - 1]} temperature in ${city.name}, ${START_YEAR} to ${END_YEAR}`}
            />
            <HotDaysChart
              stats={result.stats}
              title={`Days in ${MONTHS[month - 1]} with a daily maximum above ${threshold} °C`}
            />
            <DataTable stats={result.stats} threshold={threshold} />
          </>
        )}
      </section>

      <Limits />

      <footer>
        <p>
          Data: <a href="https://open-meteo.com/">Open-Meteo.com</a> historical weather, licensed CC BY 4.0,
          based on ERA5 reanalysis from the Copernicus Climate Change Service.
        </p>
      </footer>
    </main>
  );
}
