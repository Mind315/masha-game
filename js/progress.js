import { Storage } from "./storage.js";
import { pictures } from "./games/paintPictures.js";
import { dinosaurs } from "./games/dinosaurs.js";
import { dragons } from "./games/dragons.js";

const FOREST_GAMES = [
  { id: "counting", name: "Счёт" },
  { id: "dragonCount", name: "Драконы" },
  { id: "dragonBasket", name: "Корзина" },
  { id: "shapes", name: "Фигуры" },
  { id: "colors", name: "Цвета" },
  { id: "memory", name: "Память" },
  { id: "search", name: "Поиск" },
  { id: "feed", name: "Накорми" },
  { id: "pairs", name: "Пары" },
  { id: "sequence", name: "Ряд" },
  { id: "oddOneOut", name: "Лишний" },
  { id: "buildForest", name: "Собери" },
];

const FARM_GAMES = [
  { id: "duckPond", name: "Утята" },
  { id: "rex", name: "Малыш Рекс" },
  { id: "ptero", name: "Птеродактиль" },
  { id: "chickenYard", name: "Курочки и цыплята" },
  { id: "dinoKids", name: "Динозаврики" },
  { id: "dragonKids", name: "Драконята" },
  { id: "tractor", name: "Синий трактор" },
  { id: "cow", name: "Коровка. Пазл и раскраска" },
  { id: "catPuzzle", name: "Кошка. Пазл и раскраска" },
  { id: "henPuzzle", name: "Курочка. Пазл и раскраска" },
  { id: "fishPuzzle", name: "Рыбка. Пазл и раскраска" },
  { id: "farmTrain", name: "Паровозик с числами" },
  { id: "farmLetterTrain", name: "Паровозик с буквами" },
  ...[...dinosaurs, ...dragons].map(({ id, name }) => ({ id, name: `${name}. Соедини точки` })),
];

const SEA_GAMES = [
  { id: "plesio", name: "Плезиозавр" },
  { id: "seaShip", name: "Собери корабль" },
  { id: "seaVoyage", name: "Морской рейс" },
  { id: "seaSailboat", name: "Собери лодку" },
  { id: "seaSubmarine", name: "Собери подводную лодку" },
  { id: "seaBoats", name: "Кораблики" },
  { id: "seaFish", name: "Рыбки" },
  { id: "nursery", name: "Подводный детский сад" },
  { id: "seaPuzzles", name: "Морские пазлы" },
];

const SPACE_GAMES = [
  { id: "rocketAssembly", name: "Собери ракету" },
  { id: "spaceRockets", name: "Ракеты" },
  { id: "spaceConstellation", name: "Созвездие" },
  { id: "spacePlanets", name: "Планеты" },
  { id: "spaceStarCount", name: "Звёзды" },
  { id: "spaceNumberPlanets", name: "Числа" },
  { id: "spaceLetterPairs", name: "Буквы" },
];

const CITY_GAMES = [
  { id: "ambulance", name: "Скорая помощь" },
  { id: "cityTrain", name: "Поезд" }, { id: "cityTruck", name: "Грузовик" },
  { id: "fireEngine", name: "Пожарная машина" }, { id: "construction", name: "Стройка" },
];
const ACTIVE_FOREST = FOREST_GAMES.map((g) => g.id);
const ACTIVE_SEA = SEA_GAMES.map((g) => g.id);
const ACTIVE_SPACE = SPACE_GAMES.map((g) => g.id);

const WORLD_OF = Object.fromEntries([
  ...CITY_GAMES.map(({ id }) => [id, "city"]),
  ...pictures.map(({ id }) => [id, "art"]),
  ...FARM_GAMES.map(({ id }) => [id, "farm"]),
  ...ACTIVE_FOREST.map((id) => [id, "forest"]),
  ...ACTIVE_SEA.map((id) => [id, "sea"]),
  ...ACTIVE_SPACE.map((id) => [id, "space"]),
]);

let state = Storage.load();

function bucket(world) {
  return state[world];
}

export const Progress = {
  getState() {
    return state;
  },

  getSettings() {
    return state.settings;
  },

  saveDistrict(homes, draft = null) {
    state.district = {homes, draft};
    Storage.save(state);
  },

  updateSettings(partial) {
    state.settings = { ...state.settings, ...partial };
    Storage.save(state);
  },

  worldOf(gameId) {
    return WORLD_OF[gameId] || "forest";
  },

  isComplete(gameId) {
    const world = WORLD_OF[gameId] || "forest";
    return Boolean(bucket(world)[gameId]);
  },

  complete(gameId) {
    const world = WORLD_OF[gameId] || "forest";
    bucket(world)[gameId] = true;
    Storage.save(state);
  },

  forestStars() {
    return ACTIVE_FOREST.filter((id) => state.forest[id]).length;
  },

  forestTotal() {
    return ACTIVE_FOREST.length;
  },

  forestGames() {
    return FOREST_GAMES;
  },

  activeForestIds() {
    return ACTIVE_FOREST;
  },

  seaStars() {
    return ACTIVE_SEA.filter((id) => state.sea[id]).length;
  },

  seaTotal() {
    return ACTIVE_SEA.length;
  },

  seaGames() {
    return SEA_GAMES;
  },

  activeSeaIds() {
    return ACTIVE_SEA;
  },

  spaceStars() {
    return ACTIVE_SPACE.filter((id) => state.space[id]).length;
  },

  spaceTotal() {
    return ACTIVE_SPACE.length;
  },

  spaceGames() {
    return SPACE_GAMES;
  },

  activeSpaceIds() {
    return ACTIVE_SPACE;
  },

  farmGames() {
    return FARM_GAMES;
  },

  cityGames() {
    return CITY_GAMES;
  },

  artGames() {
    return pictures;
  },

  savePainting(id, fills, finished) {
    state.art[id] = finished;
    state.puzzleDrafts[id] = fills;
    Storage.save(state);
  },

  savePuzzle(id, draft) {
    state.puzzleDrafts[id] = draft;
    Storage.save(state);
  },

  drawingSteps({ id, points }) {
    const steps = state.dinoSteps[id];
    return Number.isInteger(steps) && steps > 0 && steps < points.length ? steps : 0;
  },

  saveDrawingSteps({ id, points }, steps) {
    if (steps === points.length) {
      state.farm[id] = true;
      delete state.dinoSteps[id];
    } else {
      state.dinoSteps[id] = steps;
    }
    Storage.save(state);
  },

  resetDrawings(drawings) {
    for (const { id } of drawings) {
      state.farm[id] = false;
      delete state.dinoSteps[id];
    }
    Storage.save(state);
  },

  islandStars() {
    return Object.keys(WORLD_OF).filter((id) => this.isComplete(id)).length;
  },

  islandTotal() {
    return Object.keys(WORLD_OF).length;
  },

  reset() {
    state = Storage.reset();
  },
};
