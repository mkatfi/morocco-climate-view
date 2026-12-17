import { fmt, signed, type Comparison } from '../climate';

type Props = { lines: string[]; comparison: Comparison | null };

export default function Summary({ lines, comparison }: Props) {
  return (
    <section aria-labelledby="summary-title" className="summary">
      <h2 id="summary-title">What the data shows</h2>
      {lines.map(l => <p key={l} className="lead">{l}</p>)}
      {comparison && (
        <dl className="cards">
          <div>
            <dt>Average {comparison.earlyRange}</dt>
            <dd>{fmt(comparison.early)} °C</dd>
          </div>
          <div>
            <dt>Average {comparison.lateRange}</dt>
            <dd>{fmt(comparison.late)} °C</dd>
          </div>
          <div>
            <dt>Difference</dt>
            <dd>{signed(comparison.late - comparison.early)} °C</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
