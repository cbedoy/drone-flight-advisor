import { useAppStore } from '../store/appStore';
import { POIType } from '../../domain/model/PointOfInterest';

const typeColors: Record<string, string> = {
  [POIType.Viewpoint]: '#8b5cf6',
  [POIType.WaterBody]: '#3b82f6',
  [POIType.Park]: '#22c55e',
  [POIType.Architecture]: '#f59e0b',
  [POIType.UrbanArea]: '#ef4444',
  [POIType.NatureReserve]: '#10b981',
};

export function POIList() {
  const { pois } = useAppStore();

  if (pois.length === 0) return null;

  const byType = pois.slice(0, 50).reduce((acc, poi) => {
    const t = poi.type;
    if (!acc[t]) acc[t] = 0;
    acc[t]++;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="poi-section">
      <h3>Nearby Points of Interest ({pois.length})</h3>
      <div className="poi-types">
        {Object.entries(byType).map(([type, count]) => (
          <div key={type} className="poi-type-badge">
            <span
              className="poi-type-dot"
              style={{ backgroundColor: typeColors[type] ?? '#666' }}
            />
            <span className="poi-type-label">{type.replace('_', ' ')}</span>
            <span className="poi-type-count">{count}</span>
          </div>
        ))}
      </div>
      <div className="poi-list">
        {pois.slice(0, 10).map((poi) => (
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
