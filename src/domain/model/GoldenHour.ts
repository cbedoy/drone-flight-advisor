export interface GoldenHourInfo {
  goldenHourMorning: { start: Date; end: Date };
  goldenHourEvening: { start: Date; end: Date };
  blueHourMorning: { start: Date; end: Date };
  blueHourEvening: { start: Date; end: Date };
  sunrise: Date;
  sunset: Date;
  solarNoon: Date;
}
