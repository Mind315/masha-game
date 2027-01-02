import { clearForest } from "./games/forest.js";
import { Progress } from "./progress.js";
import { Speech } from "./speech.js";
import { openPaint } from "./games/paint.js";
import { Audio } from "./audio.js";
import { CountingGame } from "./games/counting.js";
import { DragonCountGame } from "./games/dragonCount.js";
import { DragonBasketGame } from "./games/dragonBasket.js";
import { ShapesGame } from "./games/shapes.js";
import { ColorsGame } from "./games/colors.js";
import { MemoryGame } from "./games/memory.js";
import { SearchGame } from "./games/search.js";
import { FeedGame } from "./games/feed.js";
import { PairsGame } from "./games/pairs.js";
import { SequenceGame } from "./games/sequence.js";
import { OddOneOutGame } from "./games/oddOneOut.js";
import { BuildForestGame } from "./games/buildForest.js";
import { seaPictures } from "./games/seaPictures.js";
import { SeaBoatsGame } from "./games/seaBoats.js";
import { Nursery } from "./games/nursery.js";
import { SeaFishGame } from "./games/seaFish.js";
import { seaAssembly } from "./games/seaAssembly.js";
import { SpaceRocketsGame } from "./games/spaceRockets.js";
import { CityTrain } from "./games/cityTrain.js";
import { FireEngine } from "./games/fireEngine.js";
import { Construction } from "./games/construction.js";
import { Ambulance } from "./games/ambulance.js";
import { DuckPond } from "./games/duckPond.js";
import { CityTruck, SeaVoyage } from "./games/cityTruck.js";
import { SpaceConstellationGame } from "./games/spaceConstellation.js";
import { SpacePlanetsGame } from "./games/spacePlanets.js";
import { SpaceStarCountGame } from "./games/spaceStarCount.js";
import { SpaceNumberPlanetsGame } from "./games/spaceNumberPlanets.js";
import { SpaceLetterPairsGame } from "./games/spaceLetterPairs.js";

import { FarmTrainGame, FarmLetterTrainGame } from "./games/farmTrain.js";
import { DotGame, albumCard } from "./games/diplodocus.js";
import { dinosaurs } from "./games/dinosaurs.js";
import { dragons } from "./games/dragons.js";
import { PicturePuzzle } from "./games/cow.js";
import { ChickenYard } from "./games/chickenYard.js";
import { RexGame, PlesioGame, PteroGame } from "./games/rex.js";
import { hatchlings } from "./games/hatchlings.js";
import { TractorGame } from "./games/tractor.js";
import { RocketAssemblyGame } from "./games/rocketAssembly.js";
import { cowPieces, meadow } from "./games/cowPicture.js";
import { catPieces, room, henPieces, yard, fishPieces, reef } from "./games/animalPictures.js";

const albums = [
  { button: "open-album", title: "По точкам", drawings: dinosaurs },
  { button: "open-dragons", title: "Драконы", drawings: dragons },
];
let currentAlbum;

const GAMES = {
  ...seaAssembly,
  chickenYard: ChickenYard,
  rex: RexGame,
  ptero: PteroGame,
  plesio: PlesioGame,
  dinoKids: hatchlings(false),
  dragonKids: hatchlings(true),
  tractor: TractorGame,
  rocketAssembly: RocketAssemblyGame,
  cow: new PicturePuzzle("cow", "Коровка", "коровку", "коровке", cowPieces, meadow),
  catPuzzle: new PicturePuzzle("catPuzzle", "Кошка", "кошку", "кошке", catPieces, room),
  henPuzzle: new PicturePuzzle("henPuzzle", "Курочка", "курочку", "курочке", henPieces, yard),
  fishPuzzle: new PicturePuzzle("fishPuzzle", "Рыбка", "рыбку", "рыбке", fishPieces, reef),
  ...Object.fromEntries(albums.flatMap(({ drawings }) =>
    drawings.map((drawing) => [drawing.id, new DotGame(drawing)])
  )),
  farmTrain: FarmTrainGame,
  farmLetterTrain: FarmLetterTrainGame,
  counting: CountingGame,
  dragonCount: DragonCountGame,
  dragonBasket: DragonBasketGame,
  shapes: ShapesGame,
  colors: ColorsGame,
  memory: MemoryGame,
  search: SearchGame,
  feed: FeedGame,
  pairs: PairsGame,
  sequence: SequenceGame,
  oddOneOut: OddOneOutGame,
  buildForest: BuildForestGame,
  seaBoats: SeaBoatsGame,
  seaFish: SeaFishGame,
  nursery: Nursery,
  seaPuzzles: {
    ...BuildForestGame,
    start: (area, complete) => BuildForestGame.start(area, complete, seaPictures),
  },
  spaceRockets: SpaceRocketsGame,
  cityTrain: CityTrain,
  fireEngine: FireEngine,
  construction: Construction,
  ambulance: Ambulance,
  duckPond: DuckPond,
  cityTruck: CityTruck,
  seaVoyage: SeaVoyage,
  spaceConstellation: SpaceConstellationGame,
  spacePlanets: SpacePlanetsGame,
  spaceStarCount: SpaceStarCountGame,
  spaceNumberPlanets: SpaceNumberPlanetsGame,
  spaceLetterPairs: SpaceLetterPairsGame,
};

const WORLD_LABEL = {
  art: "рисунков",
  farm: "фермы",
  forest: "леса",
  sea: "моря",
  space: "космоса",
  city: "города",
};

let currentScreen = "island";
let currentWorld = "forest";
let currentGame = null;
let parentsHoldTimer = null;

function $(id) {
  return document.getElementById(id);
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("screen--active"));
  const el = $(`screen-${id}`);
  if (el) {
    el.classList.add("screen--active");
    currentScreen = id;
  }
}

function refreshUI() {
  for (const { button, drawings } of albums) {
    const collected = drawings.filter(({ id }) => Progress.isComplete(id)).length;
    $(button).querySelector(".album-count").textContent = `⭐ ${collected} / ${drawings.length}`;
  }
  const stars = Progress.islandStars();
  const total = Progress.islandTotal();
  $("island-stars").max = total;
  $("island-stars").value = stars;
  $("island-count").textContent = `${stars} / ${total}`;

  for (const world of Object.keys(WORLD_LABEL)) {
    const games = Progress[`${world}Games`]();
    const count = games.filter(({ id }) => Progress.isComplete(id)).length;
    const label = `⭐ ${count} / ${games.length}`;
    $(`${world}-stars-label`).textContent = label;
    $(`${world}-loc-stars`).textContent = `⭐ ${count}/${games.length}`;
    if (world === currentWorld) $("game-stars-label").textContent = label;
  }

  document.querySelectorAll(".game-spot[data-game]").forEach((spot) => {
    const id = spot.dataset.game;
    if (!GAMES[id]) return;
    const starEl = spot.querySelector(".game-spot__star");
    if (Progress.isComplete(id)) {
      spot.classList.add("game-spot--done");
      if (starEl) starEl.textContent = "⭐";
    } else {
      spot.classList.remove("game-spot--done");
      if (starEl) starEl.textContent = "";
    }
  });
}

function applySettings() {
  const s = Progress.getSettings();
  Speech.setEnabled(s.voice);
  Audio.setSound(s.sound);
  Audio.setMusic(s.music);
  $("opt-sound").checked = s.sound;
  $("opt-music").checked = s.music;
  $("opt-voice").checked = s.voice;
}

function openOverlay(id) {
  $(id).hidden = false;
}

function closeOverlay(id) {
  $(id).hidden = true;
}

function showConfetti() {
  const box = $("confetti");
  box.innerHTML = "";
  const emojis = ["⭐", "🎉", "✨", "🌟", "🎊", "💛"];
  for (let i = 0; i < 24; i++) {
    const span = document.createElement("span");
    span.textContent = emojis[i % emojis.length];
    span.style.left = `${Math.random() * 100}%`;
    span.style.animationDelay = `${Math.random() * 0.8}s`;
    span.style.animationDuration = `${1.4 + Math.random()}s`;
    box.appendChild(span);
  }
}

function onGameComplete(gameId, wasNew) {
  if (!Progress.isComplete(gameId)) Progress.complete(gameId);
  Audio.star();
  showConfetti();
  $("success-text").textContent = wasNew
    ? "Задание выполнено! Получай звёздочку!"
    : "Снова получилось! Ты молодец!";
  $("btn-success-ok").textContent = currentGame instanceof DotGame
    ? "К рисункам"
    : `К карте ${WORLD_LABEL[currentWorld] || "леса"}`;
  openOverlay("overlay-success");
  Speech.say(currentWorld === "forest" || currentWorld === "city" || gameId === "nursery" ? "Ура! Получай звёздочку!" :
    currentWorld === "farm" || gameId === "rocketAssembly" || seaAssembly[gameId]
    ? "Правильно! Молодец!" : "Ура! Ты выполнил задание! Получай звёздочку!");
  refreshUI();
}

function startGame(gameId) {
  const game = GAMES[gameId];
  if (!game) {
    Speech.say("Эта игра скоро появится!");
    return;
  }

  clearForest();
  if (currentGame?.destroy) currentGame.destroy();
  Speech.stop();
  Audio.whoosh();

  currentWorld = Progress.worldOf(gameId);
  $("screen-game").classList.toggle("forest-play", currentWorld === "forest" || gameId === "seaPuzzles");
  $("screen-game").classList.toggle("sea-puzzles", gameId === "seaPuzzles");
  currentGame = game;
  showScreen("game");
  refreshUI();
  const area = $("game-area");
  area.innerHTML = "";
  const wasNew = !Progress.isComplete(gameId);
  game.start(area, () => onGameComplete(gameId, wasNew));
}

function openAlbum() {
  const { title, drawings } = currentAlbum;
  $("album-title").textContent = title;
  $("album-clear").textContent = `↻ Очистить все ${drawings.length}`;
  $("dino-cards").innerHTML = drawings.map(albumCard).join("");
  showScreen("album");
  refreshUI();
}

function leaveGame() {
  Speech.stop();
  const returnToAlbum = currentGame instanceof DotGame;
  clearForest();
  if (currentGame?.destroy) currentGame.destroy();
  currentGame = null;
  if (returnToAlbum) return openAlbum();
  showScreen(currentWorld);
  refreshUI();
}

function enterForest() {
  Audio.whoosh();
  currentWorld = "forest";
  showScreen("forest");
  refreshUI();
  $("forest-guide-text").textContent = "Выбери игру!";
  Speech.say("Лес! Давай пойдём исследовать лес!");
}

function enterSea() {
  Audio.whoosh();
  currentWorld = "sea";
  showScreen("sea");
  refreshUI();
  $("sea-guide-text").textContent = "Выбери игру на карте моря!";
  Speech.say("Море! Давай пойдём исследовать море!");
}

function enterSpace() {
  Audio.whoosh();
  currentWorld = "space";
  showScreen("space");
  refreshUI();
  $("space-guide-text").textContent = "Выбери игру на карте космоса!";
  Speech.say("Космос! Давай искать буквы среди звёзд!");
}

function backToIsland() {
  Speech.stop();
  Audio.whoosh();
  showScreen("island");
  refreshUI();
  Speech.say("Возвращаемся на остров!");
}

function fillParentsList() {
  const list = $("parents-list");
  list.innerHTML = "";

  const addSection = (title, games) => {
    const header = document.createElement("li");
    header.className = "parents-section";
    header.innerHTML = `<strong>${title}</strong>`;
    list.appendChild(header);
    games.forEach((g) => {
      const li = document.createElement("li");
      const done = Progress.isComplete(g.id);
      li.innerHTML = `<span>${g.name}</span><span>${done ? "⭐" : "☆"}</span>`;
      list.appendChild(li);
    });
  };

  addSection("Лес", Progress.forestGames());
  addSection("Ферма", Progress.farmGames());
  addSection("Море", Progress.seaGames());
  addSection("Космос", Progress.spaceGames());
  addSection("Город", Progress.cityGames());
  addSection("Рисунки", Progress.artGames());
  $("parents-total").textContent = `${Progress.islandStars()} / ${Progress.islandTotal()} игр`;
}

function bindEvents() {
  for (const album of albums) {
    $(album.button).addEventListener("click", () => {
      currentAlbum = album;
      openAlbum();
      Speech.say("Выбери яйцо и соедини точки!");
    });
  }
  $("album-back").addEventListener("click", () => {
    Speech.stop();
    showScreen("farm");
  });
  $("dino-cards").addEventListener("click", (event) => {
    const card = event.target.closest(".dino-card");
    if (card) startGame(card.dataset.game);
  });
  $("album-clear").addEventListener("click", () => {
    Speech.stop();
    Progress.resetDrawings(currentAlbum.drawings);
    Audio.whoosh();
    openAlbum();
  });
  document.querySelector(".yard-icon").innerHTML = ChickenYard.icon;
  document.querySelectorAll(".kids-icon").forEach(icon => {
    icon.innerHTML = GAMES[icon.parentElement.dataset.game].icon;
  });
  $("loc-art").addEventListener("click", () => {
    Audio.whoosh();
    showScreen("art");
    openPaint(backToIsland, showConfetti);
  });
  $("loc-farm").addEventListener("mouseenter", () => Audio.click());
  $("loc-farm").addEventListener("click", () => {
    Audio.whoosh();
    currentWorld = "farm";
    showScreen(currentWorld);
    refreshUI();
    Speech.say("Ферма! Выбери игру!");
  });
  $("btn-back-island-farm").addEventListener("click", backToIsland);
  CityTrain.decorate(document.querySelector(".city-map"));
  document.querySelector(".duck-icon").innerHTML = DuckPond.icon;
  document.querySelectorAll(".city-machine").forEach(el => {
    el.innerHTML = GAMES[el.parentElement.dataset.game].icon;
  });
  document.querySelector(".city-truck-icon").innerHTML = CityTruck.icon;
  document.querySelector(".voyage-icon").innerHTML = SeaVoyage.icon;
  $("loc-city").addEventListener("click", () => {
    Audio.whoosh();
    currentWorld = "city";
    showScreen(currentWorld);
    refreshUI();
    Speech.say("Добро пожаловать в город! Выбери игру!");
  });
  $("btn-back-island-city").addEventListener("click", backToIsland);

  $("loc-forest").addEventListener("mouseenter", () => {
    Audio.click();
  });
  $("loc-forest").addEventListener("click", enterForest);

  $("loc-sea").addEventListener("mouseenter", () => {
    Audio.click();
  });
  $("loc-sea").addEventListener("click", enterSea);

  $("loc-space").addEventListener("mouseenter", () => {
    Audio.click();
  });
  $("loc-space").addEventListener("click", enterSpace);

  document.querySelectorAll(".location--locked").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.querySelector(".location__name")?.textContent || "локация";
      Speech.say(`Скоро здесь будет ${name.toLowerCase()}!`);
    });
  });


  $("btn-back-island").addEventListener("click", backToIsland);

  $("btn-back-island-sea").addEventListener("mouseenter", () => Speech.say("Назад", { interrupt: false }));
  $("btn-back-island-sea").addEventListener("click", backToIsland);

  $("btn-back-island-space").addEventListener("mouseenter", () => Speech.say("Назад", { interrupt: false }));
  $("btn-back-island-space").addEventListener("click", backToIsland);

  $("btn-back-world").addEventListener("click", leaveGame);

  document.querySelectorAll(".game-spot[data-game]").forEach((spot) => {
    spot.addEventListener("click", () => {
      if (spot.disabled || spot.classList.contains("game-spot--locked")) {
        Speech.say("Эта игра скоро откроется!");
        return;
      }
      const id = spot.dataset.game;
      if (spot.dataset.world) currentWorld = spot.dataset.world;
      startGame(id);
    });
  });

  $("btn-help").addEventListener("click", () => {
    Audio.click();
    currentGame?.help?.();
  });
  // A drag can suppress the next synthetic click on a touch screen.
  $("btn-help").addEventListener("touchend", (event) => {
    if (currentGame !== CityTrain || !event.cancelable) return;
    event.preventDefault();
    event.currentTarget.click();
  }, { passive: false });

  $("btn-success-ok").addEventListener("click", () => {
    closeOverlay("overlay-success");
    leaveGame();
  });

  $("btn-settings").addEventListener("click", () => {
    applySettings();
    openOverlay("overlay-settings");
  });
  $("btn-settings-close").addEventListener("click", () => {
    Progress.updateSettings({
      sound: $("opt-sound").checked,
      music: $("opt-music").checked,
      voice: $("opt-voice").checked,
    });
    applySettings();
    closeOverlay("overlay-settings");
  });
  $("opt-sound").addEventListener("change", (e) => {
    Progress.updateSettings({ sound: e.target.checked });
    Audio.setSound(e.target.checked);
  });
  $("opt-music").addEventListener("change", (e) => {
    Progress.updateSettings({ music: e.target.checked });
    Audio.setMusic(e.target.checked);
  });
  $("opt-voice").addEventListener("change", (e) => {
    Progress.updateSettings({ voice: e.target.checked });
    Speech.setEnabled(e.target.checked);
  });

  const parentsBtn = $("btn-parents");
  let parentsHoldStarted = 0;
  const HOLD_MS = 3000;

  const startHold = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    clearTimeout(parentsHoldTimer);
    parentsHoldStarted = Date.now();
    parentsBtn.classList.add("btn-parents--holding");
    parentsBtn.setPointerCapture?.(e.pointerId);
    parentsHoldTimer = setTimeout(() => {
      parentsBtn.classList.remove("btn-parents--holding");
      parentsHoldStarted = 0;
      fillParentsList();
      openOverlay("overlay-parents");
      Audio.click();
    }, HOLD_MS);
  };

  const cancelHold = (e) => {
    const held = parentsHoldStarted ? Date.now() - parentsHoldStarted : 0;
    clearTimeout(parentsHoldTimer);
    parentsHoldTimer = null;
    parentsBtn.classList.remove("btn-parents--holding");
    if (held > 0 && held < HOLD_MS) {
      parentsBtn.classList.add("btn-parents--hint");
      parentsBtn.title = "Удерживайте 3 секунды";
      setTimeout(() => parentsBtn.classList.remove("btn-parents--hint"), 1200);
    }
    parentsHoldStarted = 0;
    if (e?.pointerId != null) {
      try {
        parentsBtn.releasePointerCapture?.(e.pointerId);
      } catch (_) {
        /* already released */
      }
    }
  };

  parentsBtn.addEventListener("pointerdown", startHold);
  parentsBtn.addEventListener("pointerup", cancelHold);
  parentsBtn.addEventListener("pointercancel", cancelHold);
  parentsBtn.addEventListener("lostpointercapture", cancelHold);

  $("btn-parents-close").addEventListener("click", () => closeOverlay("overlay-parents"));
  $("btn-reset-progress").addEventListener("click", () => {
    Progress.reset();
    refreshUI();
    fillParentsList();
    Speech.say("Прогресс сброшен.");
  });

  const unlock = () => {
    Audio.startMusic();
    Speech.say("Привет! Давай исследуем остров!");
    window.removeEventListener("pointerdown", unlock);
  };
  window.addEventListener("pointerdown", unlock, { once: true });
}

export async function init() {
  document.querySelector('[data-game="nursery"] .game-spot__icon').innerHTML = Nursery.icon;
  document.querySelector('[data-game="plesio"] .game-spot__icon').innerHTML = PlesioGame.icon;
  for (const [id, game] of Object.entries(seaAssembly)) {
    document.querySelector(`[data-game="${id}"] .game-spot__icon`).innerHTML = game.icon;
  }
  document.querySelector('[data-game="tractor"] .dino-icon').innerHTML = TractorGame.icon;
  document.querySelector('[data-game="rocketAssembly"] .game-spot__icon').innerHTML = RocketAssemblyGame.icon;
  applySettings();
  refreshUI();
  bindEvents();
  showScreen("island");
  await Speech.init();
}

init();
