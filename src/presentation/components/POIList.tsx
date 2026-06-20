import { useTranslation } from 'react-i18next';
import { useAppStore } from '../store/appStore';
import { POIType } from '../../domain/model/PointOfInterest';

const typeColors: Record<string, string> = {
  [POIType.Viewpoint]: '#D4A76A',
  [POIType.WaterBody]: '#3b82f6',
  [POIType.Park]: '#4CAF50',
  [POIType.Architecture]: '#f59e0b',
  [POIType.UrbanArea]: '#EF5350',
  [POIType.NatureReserve]: '#10b981',
};

export function POIList() {
  const { t } = useTranslation();
  const { pois } = useAppStore();

  if (pois.length === 0) {
    return <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '4px 0' }}>{t('recommendation.noPois')}</div>;
  }

  const byType = pois.slice(0, 50).reduce((acc, poi) => {
    const t = poi.type;
    if (!acc[t]) acc[t] = 0;
    acc[t]++;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
        {Object.entries(byType).map(([type, count]) => (
          <div key={type} className="poi-type-badge">
            <span
              className="poi-type-dot"
              style={{ backgroundColor: typeColors[type] ?? '#666' }}
            />
            <span>{type.replace('_', ' ')}</span>
            <span style={{ color: 'var(--text-muted)', marginLeft: 2 }}>({count})</span>
          </div>
        ))}
      </div>
      <div>
        {pois.slice(0, 8).map((poi) => (
          <div key={poi.id} className="poi-item">
            <span
              className="poi-dot"
              style={{ backgroundColor: typeColors[poi.type] ?? '#666' }}
            />
            <span className="poi-name">{poi.name}</span>
            <span className="poi-dist">{poi.distance.toFixed(1)} km</span>
          </div>
        ))}
      </div>
    </div>
  );
}
