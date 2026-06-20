import { AirspaceRestriction, RestrictionSeverity } from '../model/AirspaceRestriction';
import { RecommendationFactor } from '../model/Recommendation';

export class AirspaceUseCase {
  evaluate(restrictions: AirspaceRestriction[]): RecommendationFactor {
    if (restrictions.length === 0) {
      return {
        name: 'Airspace Restrictions',
        score: 100,
        weight: 0.30,
        details: 'No restricted zones detected',
        status: 'good',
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
        details: `${critical} critical restriction(s) nearby (airport/military)`,
        status: 'bad',
      };
    }

    if (high > 0) {
      return {
        name: 'Airspace Restrictions',
        score: 30,
        weight: 0.30,
        details: `${high} high-severity restriction zone(s) nearby`,
        status: 'warning',
      };
    }

    return {
      name: 'Airspace Restrictions',
      score: 70,
      weight: 0.30,
      details: `${restrictions.length} restriction zone(s) nearby (non-critical)`,
      status: 'warning',
    };
  }
}
