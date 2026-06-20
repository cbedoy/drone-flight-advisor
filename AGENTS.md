# Drone Flight Advisor

React web application that recommends drone flight, photography, or video based on real-time location, weather, POIs, and airspace restrictions.

## Stack

- React 19 + TypeScript
- Zustand (state management)
- Leaflet + react-leaflet (map)
- Axios (HTTP client)
- i18next + react-i18next + i18next-browser-languagedetector (i18n)
- SunCalc (solar position / golden hour)

## APIs

| Service | API | Notes |
|---------|-----|-------|
| Location | Browser Geolocation API | Falls back to ipapi.co, then Madrid |
| Weather | OpenWeatherMap | Falls back to mock data if no API key |
| POIs | Overpass API (OSM) | Viewpoints, water, parks, architecture |
| Airspace | Overpass API (OSM) | Airports, heliports, military zones |

## Setup

```bash
cp .env.example .env
# Set REACT_APP_OPENWEATHER_API_KEY in .env (optional — mock data used if missing)
npm install
npm start
```

## Build

```bash
npm run build
# Output in build/ — deployable as static files to any web host
```

## Architecture (Clean Architecture layers)

```
src/
├── domain/
│   ├── model/          # Pure data types (no dependencies)
│   │   ├── Location.ts
│   │   ├── Weather.ts
│   │   ├── PointOfInterest.ts
│   │   ├── AirspaceRestriction.ts
│   │   ├── GoldenHour.ts
│   │   └── Recommendation.ts
│   └── usecases/       # Pure business logic (testable without browser)
│       ├── WindUseCase.ts
│       ├── AirspaceUseCase.ts
│       ├── VisibilityUseCase.ts
│       ├── LightUseCase.ts
│       └── RecommendationEngine.ts
├── data/
│   └── services/       # API integrations
│       ├── LocationService.ts
│       ├── WeatherService.ts
│       ├── POIService.ts
│       └── AirspaceService.ts
└── presentation/
    ├── store/          # Zustand state (persists radius to localStorage)
    │   └── appStore.ts
    └── components/     # React UI components
        ├── MapView.tsx
        ├── RecommendationCard.tsx
        ├── POIList.tsx
        ├── RestrictionList.tsx
        ├── RadiusSlider.tsx
        └── LoadIndicator.tsx
```

## i18n

- **English** and **Spanish** supported.
- Language auto-detected from browser (`navigator.language`). Falls back to English.
- Language toggle buttons (EN/ES) in the sidebar header.
- Translations are in `src/i18n/locales/{en,es}.json`.
- The pure domain layer (models + use cases) returns structured keys (`factorKey` + `detailKey`) instead of hardcoded strings. The presentation layer resolves them via `useTranslation`.
- When adding new user-facing text, add translation keys to both locale files.

## Development Rules

- **Every change must be committed in its own commit** — no monolithic commits. Each logical change (new feature, bug fix, refactor, dependency update, config change) gets its own commit with a descriptive message.
- Use conventional commit messages in English: `Add ...`, `Fix ...`, `Implement ...`, `Refactor ...`, `Update ...`.
- Run `npm start` to launch the dev server at `http://localhost:3000` and verify the app compiles and loads without errors in the browser. Run `npm run build` to verify the production build has no TypeScript errors or warnings.
- Keep the domain layer (models + use cases) free of browser APIs and framework imports — pure Kotlin-style modules.
- Each data source (weather, POIs, airspace) must degrade independently with its own loading/error state.
- Prefer a single HTTP client (Axios) for all external APIs.
- Do not add unnecessary dependencies.
