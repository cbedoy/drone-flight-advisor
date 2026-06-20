import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppStore } from './presentation/store/appStore';
import { RadiusSlider } from './presentation/components/RadiusSlider';
import { RecommendationCard } from './presentation/components/RecommendationCard';
import { POIList } from './presentation/components/POIList';
import { RestrictionList } from './presentation/components/RestrictionList';
import { MapView } from './presentation/components/MapView';
import { LoadingOverlay } from './presentation/components/LoadIndicator';
import { ActivityRecommendation } from './domain/model/Recommendation';
import './App.css';

function getActivityKey(activity: ActivityRecommendation | undefined): string {
  switch (activity) {
    case 'fly_drone': return 'nav.live';
    case 'photography_only': return 'nav.photo';
    case 'video_only': return 'nav.video';
    default: return 'nav.standby';
  }
}

function App() {
  const { recommendation, fetchAll, dataLoadStates } = useAppStore();
  const { t, i18n } = useTranslation();
  const [activeNav, setActiveNav] = useState('dashboard');
  const currentLang = i18n.language?.startsWith('es') ? 'es' : 'en';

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
            <span className="sidebar-logo-text">{t('app.title')}</span>
          </div>

          <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
            <button
              onClick={() => i18n.changeLanguage('en')}
              style={{
                flex: 1, padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)',
                background: currentLang === 'en' ? 'var(--bg-active)' : 'transparent',
                color: currentLang === 'en' ? 'var(--accent)' : 'var(--text-muted)',
                fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              EN
            </button>
            <button
              onClick={() => i18n.changeLanguage('es')}
              style={{
                flex: 1, padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)',
                background: currentLang === 'es' ? 'var(--bg-active)' : 'transparent',
                color: currentLang === 'es' ? 'var(--accent)' : 'var(--text-muted)',
                fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              ES
            </button>
          </div>

          <nav className="sidebar-nav">
            <div
              className={`nav-item ${activeNav === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveNav('dashboard')}
            >
              <span className="nav-icon">◈</span>
              <span className="nav-label">{t('nav.dashboard')}</span>
              {recommendation && (
                <span className="nav-badge-live">
                  {t(getActivityKey(recommendation.activity))}
                </span>
              )}
            </div>
            <div
              className={`nav-item ${activeNav === 'issues' ? 'active' : ''}`}
              onClick={() => setActiveNav('issues')}
            >
              <span className="nav-icon">⚠</span>
              <span className="nav-label">{t('nav.restrictions')}</span>
              <span className="nav-badge">{recommendation?.restrictions ?? 0}</span>
            </div>
            <div
              className={`nav-item ${activeNav === 'stations' ? 'active' : ''}`}
              onClick={() => setActiveNav('stations')}
            >
              <span className="nav-icon">📍</span>
              <span className="nav-label">{t('nav.pois')}</span>
              <span className="nav-badge">{recommendation?.nearbyPOIs ?? 0}</span>
            </div>
          </nav>
        </div>

        <div className="sidebar-content">
          {recommendation && (
            <div className="sidebar-card">
              <div className="sidebar-card-header">
                <span className="card-icon">📊</span>
                {t('sidebar.currentAnalysis')}
                <div className="live-badge" style={{ marginLeft: 'auto' }}>
                  {t('nav.live')}
                </div>
              </div>
              <div className="sidebar-card-body">
                <RecommendationCard recommendation={recommendation} />
              </div>
            </div>
          )}

          {dataLoadStates.weather.error && (
            <div className="alert alert-warning">
              ⚠️ {t('recommendation.weatherUnavailable')}
            </div>
          )}

          <div className="sidebar-card">
            <div className="sidebar-card-header">
              <span className="card-icon">⚙</span>
              {t('sidebar.configuration')}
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
                ⟳ {t('sidebar.refresh')}
              </button>
            </div>
          </div>

          <div className="sidebar-card">
            <div className="sidebar-card-header">
              <span className="card-icon">🏞</span>
              {t('sidebar.pointsOfInterest')}
              <span className="card-count">{useAppStore.getState().pois.length}</span>
            </div>
            <div className="sidebar-card-body">
              <POIList />
            </div>
          </div>

          <div className="sidebar-card">
            <div className="sidebar-card-header">
              <span className="card-icon">✈</span>
              {t('sidebar.airspaceRestrictions')}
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
            placeholder={t('search.placeholder')}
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
                {t('recommendation.bestTimeWindow')}
                <span className={`status-dot ${recommendation.overallScore >= 60 ? 'active' : 'warning'}`} />
              </div>
            </div>
            <div className="detail-card-address">
              {recommendation.bestTimeWindow.type.replace(/_/g, ' ')} — {t('recommendation.nextOptimalSlot')}
            </div>
            <div className="detail-card-stats">
              <div className="stat-item">
                <span className="stat-label">{t('recommendation.start')}</span>
                <span className="stat-value">
                  {recommendation.bestTimeWindow.start.toLocaleTimeString(currentLang === 'es' ? 'es-ES' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">{t('recommendation.end')}</span>
                <span className="stat-value">
                  {recommendation.bestTimeWindow.end.toLocaleTimeString(currentLang === 'es' ? 'es-ES' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">{t('recommendation.score')}</span>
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
