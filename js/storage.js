const STORAGE_KEY = "discovery_island_v1";

const DEFAULT_STATE = {
  district: { homes: [], draft: null },
  city: { cityTrain: false, cityTruck: false, fireEngine: false, construction: false, ambulance: false },
  farm: { farmTrain: false, farmLetterTrain: false, duckPond: false },
  dinoSteps: {},
  puzzleDrafts: {},
  art: {},
  forest: {
    counting: false,
    dragonCount: false,
    dragonBasket: false,
    shapes: false,
    colors: false,
    memory: false,
    search: false,
    feed: false,
    size: false,
    oddOneOut: false,
    sequence: false,
    pairs: false,
    buildForest: false,
  },
  sea: {
    seaShip: false,
    seaVoyage: false,
    seaSailboat: false,
    seaSubmarine: false,
    seaBoats: false,
    seaFish: false,
  },
  space: {
    rocketAssembly: false,
    spaceRockets: false,
    spaceConstellation: false,
    spacePlanets: false,
    spaceStarCount: false,
    spaceNumberPlanets: false,
    spaceLetterPairs: false,
  },
  settings: {
    sound: true,
    music: true,
    voice: true,
  },
};

export const Storage = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        district: parsed.district ?? structuredClone(DEFAULT_STATE.district),
        city: { ...DEFAULT_STATE.city, ...parsed.city },
        forest: { ...DEFAULT_STATE.forest, ...parsed.forest },
        farm: { ...DEFAULT_STATE.farm, ...parsed.farm },
        dinoSteps: { ...parsed.dinoSteps },
        puzzleDrafts: { cow: parsed.cowDraft || null, ...parsed.puzzleDrafts },
        art: { ...parsed.art },
        sea: { ...DEFAULT_STATE.sea, ...(parsed.sea || {}) },
        space: { ...DEFAULT_STATE.space, ...(parsed.space || {}) },
        settings: { ...DEFAULT_STATE.settings, ...parsed.settings },
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  },

  save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  reset() {
    localStorage.removeItem(STORAGE_KEY);
    return structuredClone(DEFAULT_STATE);
  },
};
