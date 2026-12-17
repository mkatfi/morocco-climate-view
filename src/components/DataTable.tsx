import { fmt, type YearStat } from '../climate';

export default function DataTable({ stats, threshold }: { stats: YearStat[]; threshold: number }) {
  return (
    <details className="table-details">
      <summary>Show the numbers as a table</summary>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Yearly values, scrolls sideways">
        <table>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Average (°C)</th>
              <th scope="col">Days above {threshold} °C</th>
              <th scope="col">Days with data</th>
            </tr>
          </thead>
          <tbody>
            {stats.map(s => (
              <tr key={s.year}>
                <th scope="row">{s.year}</th>
                <td>{s.mean === null ? 'Too many missing days' : fmt(s.mean)}</td>
                <td>{s.hotDays}</td>
                <td>{s.validDays} of {s.daysInMonth}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
