import { useAppStore } from '../store/appStore';
import { RestrictionSeverity } from '../../domain/model/AirspaceRestriction';

const severityColors: Record<string, string> = {
  [RestrictionSeverity.Critical]: '#ef4444',
  [RestrictionSeverity.High]: '#f97316',
  [RestrictionSeverity.Medium]: '#eab308',
  [RestrictionSeverity.Low]: '#22c55e',
};

export function RestrictionList() {
  const { restrictions } = useAppStore();

  if (restrictions.length === 0) return null;

  return (
    <div className="restriction-section">
      <h3>Airspace Restrictions ({restrictions.length})</h3>
      <div className="restriction-list">
        {restrictions.map((r, i) => (
          <div key={i} className="restriction-item">
            <span
              className="restriction-dot"
              style={{ backgroundColor: severityColors[r.severity] ?? '#666' }}
            />
            <div className="restriction-info">
              <span className="restriction-name">{r.name}</span>
              <span className="restriction-detail">
                {r.type} · {r.radiusKm} km radius
              </span>
            </div>
            <span className="restriction-severity">{r.severity}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
