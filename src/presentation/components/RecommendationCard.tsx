import { Recommendation, RecommendationFactor } from '../../domain/model/Recommendation';

function getActivityLabel(activity: string): string {
  switch (activity) {
    case 'fly_drone': return 'Drone flight recommended';
    case 'photography_only': return 'Photography only';
    case 'video_only': return 'Video only';
    case 'not_recommended': return 'Not recommended';
    default: return activity;
  }
}

function getScoreColor(score: number): string {
  if (score >= 75) return '#4CAF50';
  if (score >= 50) return '#D4A76A';
  if (score >= 30) return '#f97316';
  return '#EF5350';
}

function ScoreRing({ score }: { score: number }) {
  const color = getScoreColor(score);
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="rec-score-ring">
      <svg viewBox="0 0 48 48">
        <circle className="rec-score-ring-bg" cx="24" cy="24" r={radius} />
        <circle
          className="rec-score-ring-fill"
          cx="24"
          cy="24"
          r={radius}
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="rec-score-ring-text" style={{ color }}>
        {score}
      </div>
    </div>
  );
}

function FactorBar({ factor }: { factor: RecommendationFactor }) {
  const color = factor.status === 'good' ? '#4CAF50' : factor.status === 'warning' ? '#D4A76A' : '#EF5350';
  return (
    <div className="factor-item">
      <div className="factor-header">
        <span className="factor-name">{factor.name}</span>
        <span className="factor-score" style={{ color }}>{factor.score}</span>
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

interface Props {
  recommendation: Recommendation;
}

export function RecommendationCard({ recommendation }: Props) {
  const r = recommendation;
  return (
    <div>
      <div className="rec-header">
        <ScoreRing score={r.overallScore} />
        <div className="rec-info">
          <div className="rec-activity">{getActivityLabel(r.activity)}</div>
          <div className="rec-reason">{r.mainReason}</div>
        </div>
      </div>

      <div className="rec-meta-row">
        <div className="rec-meta-item">📍 {r.nearbyPOIs} POIs</div>
        <div className="rec-meta-item">✈️ {r.restrictions} restrictions</div>
        <div className="rec-meta-item">🌤️ {r.weatherSummary}</div>
      </div>

      <div className="factors-section">
        {r.factors.map((f, i) => (
          <FactorBar key={i} factor={f} />
        ))}
      </div>
    </div>
  );
}
