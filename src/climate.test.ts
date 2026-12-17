import { monthlyStats, linearTrend, compareDecades } from './climate';
import type { Daily } from './api';

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error('FAIL: ' + msg);
  console.log('ok  - ' + msg);
}

// Fake data: every July day is 20 °C in 2000, 22 °C in 2001; 2002 is missing most days
const time: string[] = [], mean: (number | null)[] = [], max: (number | null)[] = [];
for (const [year, temp] of [[2000, 20], [2001, 22], [2002, 25]] as const) {
  for (let d = 1; d <= 31; d++) {
    time.push(`${year}-07-${String(d).padStart(2, '0')}`);
    const missing = year === 2002 && d > 5;
    mean.push(missing ? null : temp);
    max.push(missing ? null : temp + 15);
  }
}
const daily: Daily = { time, mean, max };

const stats = monthlyStats(daily, 7, 36);
assert(stats.length === 3, 'one row per year');
assert(stats[0].mean === 20 && stats[1].mean === 22, 'monthly mean is averaged correctly');
assert(stats[2].mean === null, 'a month with too many missing days has no mean');
assert(stats[0].hotDays === 0 && stats[1].hotDays === 31, 'days above the threshold are counted (35 vs 37)');

const t = linearTrend([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => ({ x, y: 2 * x + 1 })));
assert(!!t && Math.abs(t.slope - 2) < 1e-9 && Math.abs(t.intercept - 1) < 1e-9, 'trend finds slope 2 and intercept 1');
assert(linearTrend([{ x: 1, y: 1 }, { x: 2, y: 2 }]) === null, 'too few points gives no trend');

const years = Array.from({ length: 20 }, (_, i) => ({ year: 2000 + i, mean: i < 10 ? 10 : 12, hotDays: 0, validDays: 31, daysInMonth: 31 }));
const c = compareDecades(years);
assert(!!c && c.early === 10 && c.late === 12 && c.earlyRange === '2000–2009', 'first and last ten years are compared');
console.log('all tests passed');
