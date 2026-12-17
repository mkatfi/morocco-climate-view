import type { Demo } from '../useClimate';

export default function DemoControls({ onDemo }: { onDemo: (d: Demo) => void }) {
  return (
    <details className="demo">
      <summary>Test how the app handles a slow or failing source</summary>
      <p>Each button runs a real request and forces one problem, so you can see it without editing code.</p>
      <div className="demo-buttons">
        <button type="button" onClick={() => onDemo('slow')}>Slow response</button>
        <button type="button" onClick={() => onDemo('timeout')}>Timeout</button>
        <button type="button" onClick={() => onDemo('fail')}>Unreachable source</button>
      </div>
    </details>
  );
}
