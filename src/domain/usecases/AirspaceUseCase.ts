import { AirspaceRestriction, RestrictionSeverity } from '../model/AirspaceRestriction';
import { RecommendationFactor } from '../model/Recommendation';

export class AirspaceUseCase {
  evaluate(restrictions: AirspaceRestriction[]): RecommendationFactor {
    if (restrictions.length === 0) {
      return {
        name: 'Airspace Restrictions',
        score: 100,
        weight: 0.30,
        details: '',
        status: 'good',
        factorKey: 'airspace',
        detailKey: 'none',
      };
    }

    const critical = restrictions.filter(
      (r) => r.severity === RestrictionSeverity.Critical
    ).length;
    const high = restrictions.filter(
      (r) => r.severity === RestrictionSeverity.High
    ).length;

    if (critical > 0) {
      return {
        name: 'Airspace Restrictions',
        score: 0,
        weight: 0.30,
        details: '',
        status: 'bad',
        factorKey: 'airspace',
        detailKey: 'critical',
        detailParams: { count: critical },
      };
    }

    if (high > 0) {
      return {
        name: 'Airspace Restrictions',
        score: 30,
        weight: 0.30,
        details: '',
        status: 'warning',
        factorKey: 'airspace',
        detailKey: 'high',
        detailParams: { count: high },
      };
    }

    return {
      name: 'Airspace Restrictions',
      score: 70,
      weight: 0.30,
      details: '',
      status: 'warning',
      factorKey: 'airspace',
      detailKey: 'warning',
      detailParams: { count: restrictions.length },
    };
  }
}
