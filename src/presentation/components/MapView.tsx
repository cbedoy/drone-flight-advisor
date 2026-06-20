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
  [RestrictionSeverity.Critical]: '#ef4444',
  [RestrictionSeverity.High]: '#f97316',
  [RestrictionSeverity.Medium]: '#eab308',
  [RestrictionSeverity.Low]: '#22c55e',
};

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
    <div className="map-wrapper">
      <MapContainer
        center={defaultCenter}
        zoom={11}
        className="map-container"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater />

        {location && (
          <>
            <Marker position={[location.lat, location.lng]}>
              <Popup>Your location</Popup>
            </Marker>
            <Circle
              center={[location.lat, location.lng]}
              radius={radiusKm * 1000}
              pathOptions={{
                color: '#3b82f6',
                fillColor: '#3b82f6',
                fillOpacity: 0.08,
                weight: 2,
                dashArray: '5, 5',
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
              color: restrictionColors[r.severity] ?? '#ef4444',
              fillColor: restrictionColors[r.severity] ?? '#ef4444',
              fillOpacity: 0.15,
              weight: 2,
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
