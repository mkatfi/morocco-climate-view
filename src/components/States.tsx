export function LoadingView({ cityName }: { cityName: string }) {
  return (
    <>
      <div className="panel loading">
        <span className="icon" />
        <div>
          <h3>Loading 40 years of daily temperatures for {cityName}</h3>
          <p>This is a large request, so it can take several seconds the first time.</p>
        </div>
      </div>
      <div className="skeleton" aria-hidden="true"><div /><div /></div>
    </>
  );
}

type ErrorProps = { title: string; message: string; onRetry: () => void };

export function ErrorView({ title, message, onRetry }: ErrorProps) {
  return (
    <div className="panel error" role="alert">
      <span className="icon" aria-hidden="true">!</span>
      <div>
        <h3>{title}</h3>
        <p>{message}</p>
        <button type="button" className="primary" onClick={onRetry}>Try again</button>
      </div>
    </div>
  );
}
