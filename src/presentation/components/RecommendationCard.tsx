import { Recommendation } from '../../domain/model/Recommendation';
import { RecommendationFactor } from '../../domain/model/Recommendation';

function getActivityLabel(activity: string): string {
  switch (activity) {
    case 'fly_drone': return 'Recommend flying drone';
    case 'photography_only': return 'Recommend photography (no flight)';
    case 'video_only': return 'Recommend video (no flight)';
    case 'not_recommended': return 'Not recommended';
    default: return activity;
  }
}

function getActivityIcon(activity: string): string {
  switch (activity) {
    case 'fly_drone': return '🛸';
    case 'photography_only': return '📷';
    case 'video_only': return '🎥';
    case 'not_recommended': return '⛔';
    default: return '❓';
  }
}

function getScoreColor(score: number): string {
  if (score >= 75) return '#22c55e';
  if (score >= 50) return '#eab308';
  if (score >= 30) return '#f97316';
  return '#ef4444';
}

function FactorBar({ factor }: { factor: RecommendationFactor }) {
  const color = factor.status === 'good' ? '#22c55e' : factor.status === 'warning' ? '#eab308' : '#ef4444';
  return (
    <div className="factor">
      <div className="factor-header">
        <span className="factor-name">{factor.name}</span>
        <span className="factor-score">{factor.score}/100</span>
      </div>
      <div className="factor-bar-bg">
        <div
          className="factor-bar-fill"
          style={{
            width: `${factor.score}%`,
            backgroundColor: color,
          }}
        />
      </div>
      <div className="factor-detail">{factor.details}</div>
    </div>
  );
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatWindowLabel(type: string): string {
  switch (type) {
    case 'golden_hour_morning': return 'Morning Golden Hour';
    case 'golden_hour_evening': return 'Evening Golden Hour';
    case 'blue_hour_morning': return 'Morning Blue Hour';
    case 'blue_hour_evening': return 'Evening Blue Hour';
    default: return type;
  }
}

interface Props {
  recommendation: Recommendation;
}

export function RecommendationCard({ recommendation }: Props) {
  const r = recommendation;
  return (
    <div className="recommendation-card">
      <div className="rec-header">
        <span className="rec-icon">{getActivityIcon(r.activity)}</span>
        <div className="rec-info">
          <div className="rec-activity">{getActivityLabel(r.activity)}</div>
          <div className="rec-score-wrapper">
            <div className="rec-score-bar-bg">
              <div
                className="rec-score-bar-fill"
                style={{
                  width: `${r.overallScore}%`,
                  backgroundColor: getScoreColor(r.overallScore),
                }}
              />
            </div>
            <span className="rec-score-text">{r.overallScore}/100</span>
          </div>
        </div>
      </div>

      <div className="rec-reason">{r.mainReason}</div>

      <div className="rec-meta">
        <span>📍 {r.nearbyPOIs} POIs</span>
        <span>✈️ {r.restrictions} restrictions</span>
        <span>🌤️ {r.weatherSummary}</span>
      </div>

      {r.bestTimeWindow && (
        <div className="rec-best-time">
          <strong>Best time:</strong> {formatWindowLabel(r.bestTimeWindow.type)} —{' '}
          {formatTime(r.bestTimeWindow.start)} to {formatTime(r.bestTimeWindow.end)}
        </div>
      )}

      <div className="rec-factors">
        {r.factors.map((f, i) => (
          <FactorBar key={i} factor={f} />
        ))}
      </div>
    </div>
  );
}
