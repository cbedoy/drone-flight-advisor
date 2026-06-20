import { useAppStore } from '../store/appStore';

interface LoadIndicatorProps {
  label: string;
  isLoading: boolean;
  error: string | null;
  children?: React.ReactNode;
}

export function LoadIndicator({ label, isLoading, error, children }: LoadIndicatorProps) {
  return (
    <div className="load-indicator">
      <div className="load-header">
        <span className="load-label">{label}</span>
        {isLoading && <span className="load-spinner" />}
        {error && <span className="load-error" title={error}>⚠️</span>}
        {!isLoading && !error && <span className="load-ok">✓</span>}
      </div>
      {error && <div className="load-error-msg">{error}</div>}
      {children && <div className="load-content">{children}</div>}
    </div>
  );
}

export function LoadingOverlay() {
  const { dataLoadStates } = useAppStore();
  const anyLoading =
    dataLoadStates.location.loading ||
    dataLoadStates.weather.loading ||
    dataLoadStates.pois.loading ||
    dataLoadStates.airspace.loading;

  if (!anyLoading) return null;

  return (
    <div className="loading-overlay">
      <div className="loading-content">
        <div className="loading-spinner-big" />
        <div className="loading-text">Analyzing conditions...</div>
        <div className="loading-sub">
          {dataLoadStates.location.loading && <span>📍 Location... </span>}
          {dataLoadStates.weather.loading && <span>🌤️ Weather... </span>}
          {dataLoadStates.pois.loading && <span>🏞️ POIs... </span>}
          {dataLoadStates.airspace.loading && <span>✈️ Airspace... </span>}
        </div>
      </div>
    </div>
  );
}
