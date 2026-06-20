import { create } from 'zustand';
import { Coordinates } from '../../domain/model/Location';
import { WeatherData } from '../../domain/model/Weather';
import { PointOfInterest } from '../../domain/model/PointOfInterest';
import { AirspaceRestriction } from '../../domain/model/AirspaceRestriction';
import { Recommendation } from '../../domain/model/Recommendation';
import { RecommendationEngine } from '../../domain/usecases/RecommendationEngine';
import { locationService } from '../../data/services/LocationService';
import { weatherService } from '../../data/services/WeatherService';
import { poiService } from '../../data/services/POIService';
import { airspaceService } from '../../data/services/AirspaceService';

interface LoadState {
  loading: boolean;
  error: string | null;
}

interface DataLoadStates {
  location: LoadState;
  weather: LoadState;
  pois: LoadState;
  airspace: LoadState;
}

interface AppState {
  location: Coordinates | null;
  radiusKm: number;
  weather: WeatherData | null;
  pois: PointOfInterest[];
  restrictions: AirspaceRestriction[];
  recommendation: Recommendation | null;
  dataLoadStates: DataLoadStates;
  engine: RecommendationEngine;

  setRadius: (km: number) => void;
  fetchAll: () => Promise<void>;
}

const STORAGE_KEY = 'drone_advisor_radius';

function loadRadius(): number {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return Math.min(25, Math.max(1, parseInt(stored, 10)));
  } catch {}
  return 10;
}

export const useAppStore = create<AppState>((set, get) => ({
  location: null,
  radiusKm: loadRadius(),
  weather: null,
  pois: [],
  restrictions: [],
  recommendation: null,
  engine: new RecommendationEngine(),
  dataLoadStates: {
    location: { loading: false, error: null },
    weather: { loading: false, error: null },
    pois: { loading: false, error: null },
    airspace: { loading: false, error: null },
  },

  setRadius: (km: number) => {
    localStorage.setItem(STORAGE_KEY, km.toString());
    set({ radiusKm: km });
  },

  fetchAll: async () => {
    set({
      dataLoadStates: {
        location: { loading: true, error: null },
        weather: { loading: false, error: null },
        pois: { loading: false, error: null },
        airspace: { loading: false, error: null },
      },
    });

    let coords: Coordinates;
    try {
      coords = await locationService.getCurrentLocation();
      set({
        location: coords,
        dataLoadStates: {
          location: { loading: false, error: null },
          weather: { loading: true, error: null },
          pois: { loading: true, error: null },
          airspace: { loading: true, error: null },
        },
      });
    } catch (err: any) {
      coords = await locationService.getFallbackLocation();
      set({
        location: coords,
        dataLoadStates: {
          location: { loading: false, error: err.message },
          weather: { loading: true, error: null },
          pois: { loading: true, error: null },
          airspace: { loading: true, error: null },
        },
      });
    }

    const { radiusKm, engine } = get();

    const weatherPromise = weatherService
      .getCurrentWeather(coords.lat, coords.lng)
      .then((weather) => {
        set({
          weather,
          dataLoadStates: {
            ...get().dataLoadStates,
            weather: { loading: false, error: null },
          },
        });
      })
      .catch((err: any) => {
        set({
          dataLoadStates: {
            ...get().dataLoadStates,
            weather: { loading: false, error: err.message },
          },
        });
      });

    const poiPromise = poiService
      .getNearbyPOIs(coords, radiusKm)
      .then((pois) => {
        set({
          pois,
          dataLoadStates: {
            ...get().dataLoadStates,
            pois: { loading: false, error: null },
          },
        });
      })
      .catch((err: any) => {
        set({
          dataLoadStates: {
            ...get().dataLoadStates,
            pois: { loading: false, error: err.message },
          },
        });
      });

    const airspacePromise = airspaceService
      .getRestrictions(coords, radiusKm)
      .then((restrictions) => {
        set({
          restrictions,
          dataLoadStates: {
            ...get().dataLoadStates,
            airspace: { loading: false, error: null },
          },
        });
      })
      .catch((err: any) => {
        set({
          dataLoadStates: {
            ...get().dataLoadStates,
            airspace: { loading: false, error: err.message },
          },
        });
      });

    await Promise.allSettled([weatherPromise, poiPromise, airspacePromise]);

    const { weather, pois, restrictions, location } = get();
    if (weather && location) {
      const rec = engine.evaluate(location, weather, pois, restrictions);
      set({ recommendation: rec });
    }
  },
}));
