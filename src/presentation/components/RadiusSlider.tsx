import { useAppStore } from '../store/appStore';

export function RadiusSlider() {
  const { radiusKm, setRadius } = useAppStore();

  return (
    <div className="radius-control">
      <label htmlFor="radius">
        Search radius
        <span className="slider-value">{radiusKm} km</span>
      </label>
      <input
        id="radius"
        type="range"
        min={1}
        max={25}
        value={radiusKm}
        onChange={(e) => setRadius(Number(e.target.value))}
        className="slider"
      />
      <div className="slider-labels">
        <span>1 km</span>
        <span>25 km</span>
      </div>
    </div>
  );
}
