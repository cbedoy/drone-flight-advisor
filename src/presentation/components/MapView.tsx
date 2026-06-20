import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Circle, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useAppStore } from '../store/appStore';
import { POIType } from '../../domain/model/PointOfInterest';
import { RestrictionSeverity } from '../../domain/model/AirspaceRestriction';

const poiIcons: Record<string, L.DivIcon> = {
  [POIType.Viewpoint]: L.divIcon({ className: 'poi-marker', html: '🔭', iconSize: [24, 24] }),
  [POIType.WaterBody]: L.divIcon({ className: 'poi-marker', html: '💧', iconSize: [24, 24] }),
  [POIType.Park]: L.divIcon({ className: 'poi-marker', html: '🌳', iconSize: [24, 24] }),
  [POIType.Architecture]: L.divIcon({ className: 'poi-marker', html: '🏛️', iconSize: [24, 24] }),
  [POIType.UrbanArea]: L.divIcon({ className: 'poi-marker', html: '🏙️', iconSize: [24, 24] }),
  [POIType.NatureReserve]: L.divIcon({ className: 'poi-marker', html: '🌿', iconSize: [24, 24] }),
};

const restrictionColors: Record<string, string> = {
  [RestrictionSeverity.Critical]: '#EF5350',
  [RestrictionSeverity.High]: '#f97316',
  [RestrictionSeverity.Medium]: '#D4A76A',
  [RestrictionSeverity.Low]: '#4CAF50',
};

const userIcon = L.divIcon({
  className: 'user-marker',
  html: '<div style="width:16px;height:16px;background:#D4A76A;border:3px solid #1E1E1E;border-radius:50%;box-shadow:0 0 12px rgba(212,167,106,0.5);"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function MapUpdater() {
  const map = useMap();
  const { location } = useAppStore();
  const prevLoc = useRef(location);

  useEffect(() => {
    if (location && location !== prevLoc.current) {
      map.setView([location.lat, location.lng], 11);
      prevLoc.current = location;
    }
  }, [location, map]);

  return null;
}

export function MapView() {
  const { location, radiusKm, pois, restrictions } = useAppStore();

  const defaultCenter: [number, number] = location
    ? [location.lat, location.lng]
    : [40.4168, -3.7038];

  return (
    <div className="map-wrapper" style={{ width: '100%', height: '100%' }}>
      <MapContainer
        center={defaultCenter}
        zoom={11}
        className="map-container"
        zoomControl={true}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
        />
        <MapUpdater />

        {location && (
          <>
            <Marker position={[location.lat, location.lng]} icon={userIcon}>
              <Popup>Your location</Popup>
            </Marker>
            <Circle
              center={[location.lat, location.lng]}
              radius={radiusKm * 1000}
              pathOptions={{
                color: '#D4A76A',
                fillColor: '#D4A76A',
                fillOpacity: 0.06,
                weight: 1.5,
                dashArray: '4, 6',
              }}
            />
          </>
        )}

        {pois.map((poi) => (
          <Marker
            key={poi.id}
            position={[poi.lat, poi.lng]}
            icon={poiIcons[poi.type]}
          >
            <Popup>
              {poi.name}<br />
              {poi.distance.toFixed(2)} km · {poi.type.replace('_', ' ')}
            </Popup>
          </Marker>
        ))}

        {restrictions.map((r, i) => (
          <Circle
            key={`restrict-${i}`}
            center={[r.lat, r.lng]}
            radius={r.radiusKm * 1000}
            pathOptions={{
              color: restrictionColors[r.severity] ?? '#EF5350',
              fillColor: restrictionColors[r.severity] ?? '#EF5350',
              fillOpacity: 0.1,
              weight: 1.5,
            }}
          >
            <Popup>
              <strong>{r.name}</strong><br />
              {r.type} · {r.radiusKm} km radius<br />
              Severity: {r.severity}
            </Popup>
          </Circle>
        ))}
      </MapContainer>
    </div>
  );
}
