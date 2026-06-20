import { useEffect } from 'react';
import { useAppStore } from './presentation/store/appStore';
import { RadiusSlider } from './presentation/components/RadiusSlider';
import { RecommendationCard } from './presentation/components/RecommendationCard';
import { POIList } from './presentation/components/POIList';
import { RestrictionList } from './presentation/components/RestrictionList';
import { MapView } from './presentation/components/MapView';
import { LoadingOverlay } from './presentation/components/LoadIndicator';
import './App.css';

function App() {
  const { recommendation, fetchAll, dataLoadStates } = useAppStore();

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Drone Flight Advisor</h1>
        <p className="subtitle">
          Real-time drone flight recommendations based on weather, POIs, and airspace
        </p>
      </header>

      <LoadingOverlay />

      <main className="app-main">
        <aside className="sidebar">
          <section className="card">
            <h2>Configuration</h2>
            <RadiusSlider />
            <button
              className="btn-refresh"
              onClick={fetchAll}
              disabled={
                dataLoadStates.location.loading ||
                dataLoadStates.weather.loading ||
                dataLoadStates.pois.loading ||
                dataLoadStates.airspace.loading
              }
            >
              Refresh Analysis
            </button>
          </section>

          {dataLoadStates.weather.error && (
            <div className="alert alert-warning">
              ⚠️ Weather data unavailable — using estimated conditions
            </div>
          )}

          {recommendation && (
            <section className="card">
              <RecommendationCard recommendation={recommendation} />
            </section>
          )}

          <section className="card">
            <POIList />
          </section>

          <section className="card">
            <RestrictionList />
          </section>
        </aside>

        <section className="map-section">
          <MapView />
        </section>
      </main>

      <footer className="app-footer">
        <p>
          Data from OpenStreetMap (Overpass API) · Weather from OpenWeatherMap · SunCalc
        </p>
        <p>
          Always check local drone regulations before flying. This tool provides
          guidance only.
        </p>
      </footer>
    </div>
  );
}

export default App;
