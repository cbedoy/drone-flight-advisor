import { useTranslation } from 'react-i18next';
import { Recommendation, RecommendationFactor } from '../../domain/model/Recommendation';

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

function FactorBar({ factor }: { factor: RecommendationFactor & { displayName: string; displayDetail: string } }) {
  const color = factor.status === 'good' ? '#4CAF50' : factor.status === 'warning' ? '#D4A76A' : '#EF5350';
  return (
    <div className="factor-item">
      <div className="factor-header">
        <span className="factor-name">{factor.displayName}</span>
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
      <div className="factor-detail">{factor.displayDetail}</div>
    </div>
  );
}

function getFactorNameKey(name: string): string {
  switch (name) {
    case 'Wind Speed': return 'recommendation.windSpeed';
    case 'Airspace Restrictions': return 'recommendation.airspace';
    case 'Light Conditions': return 'recommendation.light';
    case 'Visibility & Rain': return 'recommendation.visibility';
    default: return name;
  }
}

interface Props {
  recommendation: Recommendation;
}

export function RecommendationCard({ recommendation }: Props) {
  const { t } = useTranslation();
  const r = recommendation;

  const mainReasonText = r.mainReasonKey
    ? t(`recommendation.${r.mainReasonKey}`, r.mainReasonParams ?? {})
    : r.mainReason;

  const weatherSummaryText = r.weatherSummaryKey
    ? t(r.weatherSummaryKey, r.weatherSummaryParams ?? {})
    : r.weatherSummary;

  const factorsWithDisplay = r.factors.map((f: RecommendationFactor) => {
    const displayName = t(getFactorNameKey(f.name), f.name);
    let displayDetail = f.details;
    if (f.detailKey && f.factorKey) {
      displayDetail = t(`factors.${f.factorKey}.${f.detailKey}`, f.detailParams ?? {});
    }
    return { ...f, displayName, displayDetail };
  });

  return (
    <div>
      <div className="rec-header">
        <ScoreRing score={r.overallScore} />
        <div className="rec-info">
          <div className="rec-activity">{t(`recommendation.${r.activity}`, r.activity)}</div>
          <div className="rec-reason">{mainReasonText}</div>
        </div>
      </div>

      <div className="rec-meta-row">
        <div className="rec-meta-item">📍 {r.nearbyPOIs} {t('recommendation.pois')}</div>
        <div className="rec-meta-item">✈️ {r.restrictions} {t('recommendation.restrictions')}</div>
        <div className="rec-meta-item">🌤️ {weatherSummaryText}</div>
      </div>

      <div className="factors-section">
        {factorsWithDisplay.map((f, i) => (
          <FactorBar key={i} factor={f} />
        ))}
      </div>
    </div>
  );
}
