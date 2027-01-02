import { feedback, later } from "./forest.js";
import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

import { objects, shuffle } from "./forestObjects.js";

const PAIR_COUNTS = [2, 3, 4, 5, 6, 8, 10];

let level = 0;
let round = 1;
let onComplete = null;
let area = null;
let busy = false;
let flipped = [];
let matched = 0;
let totalPairs = 0;
let revealing = false;

function prompt(text) {
  document.getElementById("game-instruction").textContent =
    `${level+1}/${PAIR_COUNTS.length}${level>=4 ? " · "+round+"/2" : ""} · ${text}`;
  Speech.say(text);
}

function startLevel() {
  const pairs = PAIR_COUNTS[Math.min(level, PAIR_COUNTS.length - 1)];
  totalPairs = pairs;
  matched = 0;
  flipped = [];
  busy = false;

  const chosen = shuffle(objects).slice(0, pairs);
  const cards = shuffle([...chosen, ...chosen]);

  document.getElementById("game-character").textContent = "🦉";

  area.innerHTML = "";
  area.style.position = "relative";

  const grid = document.createElement("div");
  grid.className = "memory-grid";
  grid.dataset.pairs = pairs;

  cards.forEach((symbol, idx) => {
    const card = document.createElement("button");
    card.className = "memory-card";
    card.dataset.symbol = symbol.id;
    card.setAttribute("aria-label", `Карточка ${idx+1}`);
    card.dataset.idx = String(idx);
    card.innerHTML = `
      <span class="memory-card__back">?</span>
      <span class="memory-card__face">${symbol.emoji}</span>
    `;
    card.addEventListener("click", () => onCardClick(card));
    grid.appendChild(card);
  });

  area.appendChild(grid);

  preview(2000 + pairs * 450);
}

function preview(duration) {
  revealing = true;
  const hidden = area.querySelectorAll(".memory-card:not(.memory-card--flipped,.memory-card--matched)");
  hidden.forEach(card => card.classList.add("memory-card--flipped"));
  prompt("Запомни картинки!");
  later(() => {
    hidden.forEach(card => card.classList.remove("memory-card--flipped"));
    revealing = false;
    prompt("Найди одинаковые картинки!");
  }, duration);
}

function onCardClick(card) {
  if (busy || revealing) return;
  if (card.classList.contains("memory-card--flipped") || card.classList.contains("memory-card--matched")) return;
  if (flipped.length >= 2) return;

  Audio.click();
  card.classList.add("memory-card--flipped");
  flipped.push(card);

  if (flipped.length < 2) return;

  busy = true;
  const [a, b] = flipped;

  if (a.dataset.symbol === b.dataset.symbol) {
    a.classList.add("memory-card--matched", "bounce");
    b.classList.add("memory-card--matched", "bounce");
    Audio.correct();
    matched++;
    flipped = [];
    busy = false;

    if (matched >= totalPairs) {
      busy = true;
      feedback("Все пары найдены!", () => {
        if (level >= 4 && round === 1) round++;
        else { level++; round = 1; }
        if (level >= PAIR_COUNTS.length) onComplete?.();
        else startLevel();
      });
    }
  } else {
    Audio.wrong();
    Speech.say("Попробуй ещё раз.");
    later(() => {
      a.classList.remove("memory-card--flipped");
      b.classList.remove("memory-card--flipped");
      flipped = [];
      busy = false;
    }, 950);
  }
}

export const MemoryGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    level = 0;
    round = 1;
    startLevel();
  },

  help() {
    if (busy) return;
    if (!revealing) preview(2200);
  },

  destroy() {
    busy = true;
    if (area) area.innerHTML = "";
  },
};
