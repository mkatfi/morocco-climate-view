import type { Daily } from './api';

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export type YearStat = {
  year: number;
  mean: number | null; // average of the daily means; null if too many days are missing
  hotDays: number;     // days whose maximum is above the threshold
  validDays: number;   // days that had a value
  daysInMonth: number;
};

const MIN_COVERAGE = 0.9; // a month needs at least 90% of its days to count

// Group the daily values into one row per year for the chosen month.
export function monthlyStats(daily: Daily, month: number, threshold: number): YearStat[] {
  const byYear = new Map<number, { sum: number; n: number; hot: number; maxN: number }>();

  for (let i = 0; i < daily.time.length; i++) {
    const t = daily.time[i];
    if (Number(t.slice(5, 7)) !== month) continue;
    const year = Number(t.slice(0, 4));
    const row = byYear.get(year) ?? { sum: 0, n: 0, hot: 0, maxN: 0 };
    const mean = daily.mean[i];
    const max = daily.max[i];
    if (mean !== null && mean !== undefined) { row.sum += mean; row.n += 1; }
    if (max !== null && max !== undefined) { row.maxN += 1; if (max > threshold) row.hot += 1; }
    byYear.set(year, row);
  }

  return [...byYear.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([year, r]) => {
      const daysInMonth = new Date(year, month, 0).getDate();
      const enough = r.n >= daysInMonth * MIN_COVERAGE;
      return {
        year,
        mean: enough ? r.sum / r.n : null,
        hotDays: r.hot,
        validDays: r.n,
        daysInMonth,
      };
    });
}

export type Trend = {
  slope: number;     // °C per year
  intercept: number;
  se: number;        // standard error of the slope
  n: number;
};

// Ordinary least squares straight line, plus the uncertainty of its slope.
export function linearTrend(points: { x: number; y: number }[]): Trend | null {
  const n = points.length;
  if (n < 8) return null;
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  let sxx = 0, sxy = 0;
  for (const p of points) { sxx += (p.x - mx) ** 2; sxy += (p.x - mx) * (p.y - my); }
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  let sse = 0;
  for (const p of points) sse += (p.y - (intercept + slope * p.x)) ** 2;
  const se = Math.sqrt(sse / (n - 2) / sxx);
  return { slope, intercept, se, n };
}

export type Comparison = { early: number; late: number; earlyRange: string; lateRange: string };

// Average of the first ten and the last ten usable years.
export function compareDecades(stats: YearStat[]): Comparison | null {
  const valid = stats.filter(s => s.mean !== null);
  if (valid.length < 20) return null;
  const avg = (rows: YearStat[]) => rows.reduce((s, r) => s + (r.mean as number), 0) / rows.length;
  const early = valid.slice(0, 10);
  const late = valid.slice(-10);
  return {
    early: avg(early),
    late: avg(late),
    earlyRange: `${early[0].year}–${early[early.length - 1].year}`,
    lateRange: `${late[0].year}–${late[late.length - 1].year}`,
  };
}

export const fmt = (v: number, digits = 1) => v.toFixed(digits);
export const signed = (v: number, digits = 1) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(digits);

// Plain-language summary. It says "clear" only when the trend is larger than the noise.
export function buildSummary(
  cityName: string, month: number, stats: YearStat[], trend: Trend | null
): string[] {
  const valid = stats.filter(s => s.mean !== null);
  if (!trend || valid.length === 0) {
    return ['There are too few complete years for this month to describe a trend.'];
  }
  const m = MONTHS[month - 1];
  const perDecade = trend.slope * 10;
  const margin = trend.se * 2 * 10;
  const clear = Math.abs(trend.slope) > 2 * trend.se;
  const first = valid[0].year;
  const last = valid[valid.length - 1].year;

  const warmest = valid.reduce((a, b) => ((b.mean as number) > (a.mean as number) ? b : a));
  const coolest = valid.reduce((a, b) => ((b.mean as number) < (a.mean as number) ? b : a));

  const lines = [
    `Between ${first} and ${last}, the average ${m} temperature in ${cityName} changed by about ` +
      `${signed(perDecade)} °C per decade in a straight-line fit (a rough range of ±${fmt(margin)} °C).`,
    clear
      ? 'That change is larger than the year-to-year variation, so the model data shows a shift for this month. It does not say what caused it.'
      : 'That change is within the year-to-year variation, so these data do not show a clear trend for this month.',
    `The warmest ${m} in this data was ${warmest.year} (${fmt(warmest.mean as number)} °C) and the coolest was ` +
      `${coolest.year} (${fmt(coolest.mean as number)} °C), so single years vary a lot.`,
  ];
  return lines;
}
