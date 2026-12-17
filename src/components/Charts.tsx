import {
  Bar, BarChart, CartesianGrid, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import type { Trend, YearStat } from '../climate';

const HEAT = '#b83a0a';
const INK = '#1b1a17';

type TrendProps = { stats: YearStat[]; trend: Trend | null; title: string };

export function TrendChart({ stats, trend, title }: TrendProps) {
  const rows = stats
    .filter(s => s.mean !== null)
    .map(s => ({
      year: s.year,
      mean: Number((s.mean as number).toFixed(2)),
      trend: trend ? Number((trend.intercept + trend.slope * s.year).toFixed(2)) : undefined,
    }));

  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} accessibilityLayer>
          <CartesianGrid strokeDasharray="3 3" stroke="#d9d3c7" />
          <XAxis dataKey="year" tickMargin={6} minTickGap={24} />
          <YAxis
            width={44}
            unit="°"
            domain={[(min: number) => Math.floor(min - 1), (max: number) => Math.ceil(max + 1)]}
          />
          <Tooltip formatter={v => `${Number(v).toFixed(1)} °C`} />
          <Line type="monotone" dataKey="mean" name="Monthly average" stroke={HEAT} strokeWidth={2} dot={{ r: 3 }} />
          <Line dataKey="trend" name="Straight-line trend" stroke={INK} strokeDasharray="6 4" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <p className="legend">
        <span className="key solid" /> Monthly average
        <span className="key dashed" /> Straight-line trend
      </p>
    </figure>
  );
}

type HotProps = { stats: YearStat[]; title: string };

export function HotDaysChart({ stats, title }: HotProps) {
  const rows = stats.map(s => ({ year: s.year, hotDays: s.hotDays }));
  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} accessibilityLayer>
          <CartesianGrid strokeDasharray="3 3" stroke="#d9d3c7" />
          <XAxis dataKey="year" tickMargin={6} minTickGap={24} />
          <YAxis width={44} allowDecimals={false} />
          <Tooltip formatter={v => `${v} days`} />
          <Bar dataKey="hotDays" name="Hot days" fill={HEAT} />
        </BarChart>
      </ResponsiveContainer>
    </figure>
  );
}
