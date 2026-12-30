import { highlight, later, fieldGrid } from "./forest.js";
import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

import { familiar, objects, shuffle } from "./forestObjects.js";

const ROUNDS = [
  { decoys: 4, targets: 1 },
  { decoys: 8, targets: 1 },
  { decoys: 10, targets: 1 },
  { decoys: 8, targets: 2 },
  { decoys: 9, targets: 3 },
  { decoys: 12, targets: 4 },
  { decoys: 15, targets: 5 },
  { decoys: 18, targets: 6 },
];

let round = 0;
let targets = [];
let foundIds = new Set();
let onComplete = null;
let area = null;
let busy = false;

function startRound() {
  const cfg = ROUNDS[Math.min(round, ROUNDS.length - 1)];
  foundIds = new Set();
  busy = false;

  // Two-target prompts have recorded audio in this order.
  const pool = cfg.targets <= 2 ? familiar : objects;
  targets = shuffle(pool).slice(0, cfg.targets).sort((a,b) => pool.indexOf(a) - pool.indexOf(b));
  const others = shuffle(objects.filter(obj => !targets.includes(obj)));
  const allItems = [...targets, ...others.slice(0, cfg.decoys)];
  const instruction = targets.length <= 2
    ? `Найди ${targets.map(t => t.name).join(" и ")}!`
    : "Найди все картинки, которые показаны наверху!";

  document.getElementById("game-character").textContent = "🦊";
  document.getElementById("game-instruction").textContent =
    `${round+1}/${ROUNDS.length} · ${targets.length <= 2 ? instruction : "Найди все картинки!"}`;

  area.innerHTML = "";
  area.style.position = "relative";

  const scene = document.createElement("div");
  scene.className = "search-scene";

  const chips = document.createElement("div");
  chips.className = "search-targets";
  targets.forEach((t) => {
    const chip = document.createElement("button");
    chip.className = "search-target-chip";
    chip.dataset.id = t.id;
    chip.innerHTML = t.emoji;
    chip.setAttribute("aria-label", `Найди ${t.name}`);
    chip.onclick = () => Speech.say(`Найди ${t.name}!`);
    chips.appendChild(chip);
  });
  scene.appendChild(chips);

  const field = document.createElement("div");
  const layout = {
    12: { cols: 4, narrow: 3 },
    16: { cols: 4, narrow: 4 },
    20: { cols: 5, narrow: 4 },
    24: { cols: 6, narrow: 4 },
  };
  fieldGrid(field, allItems.length, layout[allItems.length]);
  scene.append(field);
  shuffle(allItems).forEach(obj => {
    const isTarget = targets.includes(obj);
    const btn = document.createElement("button");
    btn.className = `search-item${isTarget ? "" : " search-item--decoy"}`;
    btn.innerHTML = obj.emoji;
    btn.dataset.id = obj.id;
    btn.dataset.target = isTarget ? "1" : "0";
    btn.setAttribute("aria-label", obj.name || "предмет");
    btn.addEventListener("click", () => onItemClick(btn, obj));
    field.appendChild(btn);
  });

  area.appendChild(scene);
  Speech.say(instruction);
}

function onItemClick(btn, obj) {
  if (busy) return;

  if (btn.disabled) return;
  if (targets.includes(obj)) {
    busy = true;
    btn.disabled = true;
    foundIds.add(obj.id);
    btn.classList.add("search-item--found", "bounce");
    Audio.correct();

    const chip = area.querySelector(`.search-target-chip[data-id="${obj.id}"]`);
    chip.disabled = true;
    chip.classList.add("search-target-chip--done");

    if (foundIds.size >= targets.length) {
      round++;
      if (round >= ROUNDS.length) {
        later(() => onComplete?.(), 400);
      } else {
        later(() => startRound(), 500);
      }
    } else {
      busy = false;
    }
  } else {
    btn.classList.add("shake");
    Audio.wrong();
    busy = true;
    later(() => { busy = false; }, 350);
    later(() => btn.classList.remove("shake"), 500);
  }
}

export const SearchGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    round = 0;
    startRound();
  },

  help() {
    if (busy) return;
    const next = targets.find(t => !foundIds.has(t.id));
    if (!next) return;
    highlight(area.querySelector(`.search-item[data-id="${next.id}"]`));
    Speech.say(`Найди ${next.name}!`);
  },

  destroy() {
    busy = true;
    if (area) area.innerHTML = "";
  },
};
