import { useEffect, useState } from 'react';
import { useAppStore } from './presentation/store/appStore';
import { RadiusSlider } from './presentation/components/RadiusSlider';
import { RecommendationCard } from './presentation/components/RecommendationCard';
import { POIList } from './presentation/components/POIList';
import { RestrictionList } from './presentation/components/RestrictionList';
import { MapView } from './presentation/components/MapView';
import { LoadingOverlay } from './presentation/components/LoadIndicator';
import { ActivityRecommendation } from './domain/model/Recommendation';
import './App.css';

function getActivityForNav(activity: ActivityRecommendation | undefined): string {
  switch (activity) {
    case 'fly_drone': return 'Live';
    case 'photography_only': return 'Photo';
    case 'video_only': return 'Video';
    default: return 'Standby';
  }
}

function App() {
  const { recommendation, fetchAll, dataLoadStates } = useAppStore();
  const [activeNav, setActiveNav] = useState('dashboard');

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <div className="app">
      <LoadingOverlay />

      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">🛸</div>
            <span className="sidebar-logo-text">Drone Advisor</span>
          </div>

          <nav className="sidebar-nav">
            <div
              className={`nav-item ${activeNav === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveNav('dashboard')}
            >
              <span className="nav-icon">◈</span>
              <span className="nav-label">Dashboard</span>
              {recommendation && (
                <span className="nav-badge-live">
                  {getActivityForNav(recommendation.activity)}
                </span>
              )}
            </div>
            <div
              className={`nav-item ${activeNav === 'issues' ? 'active' : ''}`}
              onClick={() => setActiveNav('issues')}
            >
              <span className="nav-icon">⚠</span>
              <span className="nav-label">Restrictions</span>
              <span className="nav-badge">{recommendation?.restrictions ?? 0}</span>
            </div>
            <div
              className={`nav-item ${activeNav === 'stations' ? 'active' : ''}`}
              onClick={() => setActiveNav('stations')}
            >
              <span className="nav-icon">📍</span>
              <span className="nav-label">POIs</span>
              <span className="nav-badge">{recommendation?.nearbyPOIs ?? 0}</span>
            </div>
          </nav>
        </div>

        <div className="sidebar-content">
          {recommendation && (
            <div className="sidebar-card">
              <div className="sidebar-card-header">
                <span className="card-icon">📊</span>
                Current Analysis
                <div className="live-badge" style={{ marginLeft: 'auto' }}>
                  Live
                </div>
              </div>
              <div className="sidebar-card-body">
                <RecommendationCard recommendation={recommendation} />
              </div>
            </div>
          )}

          {dataLoadStates.weather.error && (
            <div className="alert alert-warning">
              ⚠️ Weather data unavailable — using estimated conditions
            </div>
          )}

          <div className="sidebar-card">
            <div className="sidebar-card-header">
              <span className="card-icon">⚙</span>
              Configuration
            </div>
            <div className="sidebar-card-body">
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
                ⟳ Refresh Analysis
              </button>
            </div>
          </div>

          <div className="sidebar-card">
            <div className="sidebar-card-header">
              <span className="card-icon">🏞</span>
              Points of Interest
              <span className="card-count">{useAppStore.getState().pois.length}</span>
            </div>
            <div className="sidebar-card-body">
              <POIList />
            </div>
          </div>

          <div className="sidebar-card">
            <div className="sidebar-card-header">
              <span className="card-icon">✈</span>
              Airspace Restrictions
              <span className="card-count">{useAppStore.getState().restrictions.length}</span>
            </div>
            <div className="sidebar-card-body">
              <RestrictionList />
            </div>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            type="text"
            placeholder="Search locations, POIs, airspace..."
            readOnly
          />
        </div>

        <div className="map-wrapper">
          <MapView />
        </div>

        {recommendation && recommendation.bestTimeWindow && (
          <div className="detail-card">
            <div className="detail-card-header">
              <span className="detail-card-icon">☀</span>
              <div className="detail-card-title">
                Best Time Window
                <span className={`status-dot ${recommendation.overallScore >= 60 ? 'active' : 'warning'}`} />
              </div>
            </div>
            <div className="detail-card-address">
              {recommendation.bestTimeWindow.type.replace(/_/g, ' ')} — next optimal slot
            </div>
            <div className="detail-card-stats">
              <div className="stat-item">
                <span className="stat-label">Start</span>
                <span className="stat-value">
                  {recommendation.bestTimeWindow.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">End</span>
                <span className="stat-value">
                  {recommendation.bestTimeWindow.end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Score</span>
                <span className="stat-value" style={{ color: 'var(--accent)' }}>
                  {recommendation.overallScore}
                </span>
              </div>
            </div>
            <div className="detail-card-arrow">→</div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
