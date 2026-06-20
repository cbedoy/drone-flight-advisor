import { useTranslation } from 'react-i18next';
import { useAppStore } from '../store/appStore';
import { RestrictionSeverity } from '../../domain/model/AirspaceRestriction';

const severityColors: Record<string, string> = {
  [RestrictionSeverity.Critical]: '#EF5350',
  [RestrictionSeverity.High]: '#f97316',
  [RestrictionSeverity.Medium]: '#D4A76A',
  [RestrictionSeverity.Low]: '#4CAF50',
};

export function RestrictionList() {
  const { t } = useTranslation();
  const { restrictions } = useAppStore();

  if (restrictions.length === 0) {
    return <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '4px 0' }}>{t('recommendation.noRestrictions')}</div>;
  }

  return (
    <div>
      {restrictions.map((r, i) => (
        <div key={i} className="restriction-item">
          <span
            className="restriction-dot"
            style={{ backgroundColor: severityColors[r.severity] ?? '#EF5350' }}
          />
          <div className="restriction-info">
            <span className="restriction-name">{r.name}</span>
            <span className="restriction-detail">
              {r.type.replace('_', ' ')} · {r.radiusKm} km
            </span>
          </div>
          <span className="restriction-severity">{r.severity}</span>
        </div>
      ))}
    </div>
  );
}
