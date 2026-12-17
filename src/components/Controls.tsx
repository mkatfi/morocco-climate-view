import { CITIES } from '../cities';
import { MONTHS } from '../climate';

type Props = {
  cityId: string;
  month: number;
  thresholdText: string;
  thresholdError: string | null;
  onCity: (id: string) => void;
  onMonth: (m: number) => void;
  onThreshold: (text: string) => void;
};

export default function Controls(p: Props) {
  return (
    <form className="controls" onSubmit={e => e.preventDefault()}>
      <div className="field">
        <label htmlFor="city">City</label>
        <select id="city" value={p.cityId} onChange={e => p.onCity(e.target.value)}>
          {CITIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="month">Month</label>
        <select id="month" value={p.month} onChange={e => p.onMonth(Number(e.target.value))}>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="threshold">Hot day above (°C)</label>
        <input
          id="threshold"
          type="number"
          inputMode="numeric"
          min={20}
          max={50}
          value={p.thresholdText}
          onChange={e => p.onThreshold(e.target.value)}
          aria-invalid={p.thresholdError ? true : undefined}
          aria-describedby={p.thresholdError ? 'threshold-error' : undefined}
        />
        {p.thresholdError && <p id="threshold-error" className="field-error">{p.thresholdError}</p>}
      </div>
    </form>
  );
}
