import * as SunCalc from 'suncalc';
import { Coordinates } from '../model/Location';
import { GoldenHourInfo } from '../model/GoldenHour';
import { RecommendationFactor } from '../model/Recommendation';

function requireDate(d: Date | null, fallback: Date): Date {
  return d ?? fallback;
}

function hoursLater(hours: number): Date {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

export class LightUseCase {
  calculateGoldenHours(location: Coordinates, date: Date = new Date()): GoldenHourInfo {
    const times = SunCalc.getTimes(date, location.lat, location.lng);

    const sunrise = requireDate(times.sunrise, new Date(date));
    const sunset = requireDate(times.sunset, hoursLater(12));
    const solarNoon = requireDate(times.solarNoon, hoursLater(6));

    const goldenHourMorningStart = this.addMinutes(sunrise, -30);
    const goldenHourMorningEnd = this.addMinutes(sunrise, 60);
    const goldenHourEveningStart = this.addMinutes(sunset, -60);
    const goldenHourEveningEnd = this.addMinutes(sunset, 30);

    const blueHourMorningStart = this.addMinutes(sunrise, -60);
    const blueHourMorningEnd = this.addMinutes(sunrise, -30);
    const blueHourEveningStart = this.addMinutes(sunset, 10);
    const blueHourEveningEnd = this.addMinutes(sunset, 40);

    return {
      goldenHourMorning: { start: goldenHourMorningStart, end: goldenHourMorningEnd },
      goldenHourEvening: { start: goldenHourEveningStart, end: goldenHourEveningEnd },
      blueHourMorning: { start: blueHourMorningStart, end: blueHourMorningEnd },
      blueHourEvening: { start: blueHourEveningStart, end: blueHourEveningEnd },
      sunrise,
      sunset,
      solarNoon,
    };
  }

  getBestTimeWindow(
    location: Coordinates,
    date: Date = new Date()
  ): {
    type: 'golden_hour_morning' | 'golden_hour_evening' | 'blue_hour_morning' | 'blue_hour_evening';
    start: Date;
    end: Date;
  } | null {
    const gh = this.calculateGoldenHours(location, date);
    const now = date.getTime();

    const windows = [
      { type: 'golden_hour_morning' as const, start: gh.goldenHourMorning.start, end: gh.goldenHourMorning.end },
      { type: 'golden_hour_evening' as const, start: gh.goldenHourEvening.start, end: gh.goldenHourEvening.end },
      { type: 'blue_hour_morning' as const, start: gh.blueHourMorning.start, end: gh.blueHourMorning.end },
      { type: 'blue_hour_evening' as const, start: gh.blueHourEvening.start, end: gh.blueHourEvening.end },
    ];

    const future = windows.filter((w) => w.end.getTime() > now);
    if (future.length === 0) {
      const tomorrow = new Date(date);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return this.getBestTimeWindow(location, tomorrow);
    }

    future.sort((a, b) => a.start.getTime() - b.start.getTime());
    return future[0];
  }

  evaluate(goldenHour: GoldenHourInfo): RecommendationFactor {
    const now = new Date();
    const inGoldenHour =
      (now >= goldenHour.goldenHourMorning.start && now <= goldenHour.goldenHourMorning.end) ||
      (now >= goldenHour.goldenHourEvening.start && now <= goldenHour.goldenHourEvening.end);

    const inBlueHour =
      (now >= goldenHour.blueHourMorning.start && now <= goldenHour.blueHourMorning.end) ||
      (now >= goldenHour.blueHourEvening.start && now <= goldenHour.blueHourEvening.end);

    if (inGoldenHour) {
      return {
        name: 'Light Conditions',
        score: 100,
        weight: 0.15,
        details: 'Currently in golden hour — excellent light for photography/video',
        status: 'good',
      };
    }

    if (inBlueHour) {
      return {
        name: 'Light Conditions',
        score: 70,
        weight: 0.15,
        details: 'Currently in blue hour — good atmospheric light',
        status: 'good',
      };
    }

    const nextGoldenEvening = this.minutesUntil(goldenHour.goldenHourEvening.start);
    const nextGoldenMorning = this.minutesUntil(
      new Date(
        goldenHour.goldenHourMorning.start.getTime() + 24 * 60 * 60 * 1000
      )
    );

    const nextIn = Math.min(nextGoldenEvening, nextGoldenMorning);

    if (nextIn < 180) {
      return {
        name: 'Light Conditions',
        score: 60,
        weight: 0.15,
        details: `Next golden hour in ~${nextIn} min`,
        status: 'warning',
      };
    }

    return {
      name: 'Light Conditions',
      score: 40,
      weight: 0.15,
      details: `Next golden hour in ~${nextIn} min`,
      status: 'warning',
    };
  }

  private addMinutes(date: Date, minutes: number): Date {
    return new Date(date.getTime() + minutes * 60 * 1000);
  }

  private minutesUntil(date: Date): number {
    return Math.round((date.getTime() - Date.now()) / 60000);
  }
}
