import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

const ROUNDS_NEEDED = 6;

const WORDS = [
  { id: "car", letter: "М", name: "машина", emoji: "🚗" },
  { id: "ball", letter: "М", name: "мяч", emoji: "⚽" },
  { id: "cat", letter: "К", name: "кот", emoji: "🐱" },
  { id: "doll", letter: "К", name: "кукла", emoji: "🧸" },
  { id: "house", letter: "Д", name: "дом", emoji: "🏠" },
  { id: "tree", letter: "Д", name: "дерево", emoji: "🌳" },
  { id: "sun", letter: "С", name: "солнце", emoji: "☀️" },
  { id: "juice", letter: "С", name: "сок", emoji: "🧃" },
  { id: "fish", letter: "Р", name: "рыба", emoji: "🐟" },
  { id: "rocket", letter: "Р", name: "ракета", emoji: "🚀" },
  { id: "apple", letter: "Я", name: "яблоко", emoji: "🍎" },
  { id: "duck", letter: "У", name: "утка", emoji: "🦆" },
];

const PLANET_COLORS = ["#74c0fc", "#ffd43b", "#ff8787", "#b197fc", "#69db7c"];

const LETTER_VOICE = {
  М: "эм",
  К: "ка",
  Д: "дэ",
  С: "эс",
  Р: "эр",
  Я: "я",
  У: "у",
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let round = 0;
let target = null;
let busy = false;
let area = null;
let onComplete = null;
let lastInstruction = "";

function pickTarget() {
  return WORDS[round % WORDS.length];
}

function startRound() {
  busy = false;
  target = pickTarget();
  const decoys = shuffle(WORDS.filter((word) => word.letter !== target.letter)).slice(0, 2);
  const options = shuffle([target, ...decoys]);
  lastInstruction = `Что начинается на ${target.letter}?`;
  const voiceInstruction = `Что начинается на букву ${LETTER_VOICE[target.letter]}?`;

  document.getElementById("game-character").textContent = "🪐";
  document.getElementById("game-instruction").textContent = lastInstruction;

  area.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "space-game space-planets";

  const meta = document.createElement("p");
  meta.className = "space-game__meta";
  meta.textContent = `Раунд ${round + 1} из ${ROUNDS_NEEDED}`;
  wrap.appendChild(meta);

  const grid = document.createElement("div");
  grid.className = "space-planets__grid";

  options.forEach((word, index) => {
    const btn = document.createElement("button");
    btn.className = "space-word-planet";
    btn.type = "button";
    btn.style.setProperty("--planet-color", PLANET_COLORS[index % PLANET_COLORS.length]);
    btn.setAttribute("aria-label", word.name);
    btn.innerHTML = `
      <span class="space-word-planet__body">
        <span class="space-word-planet__emoji">${word.emoji}</span>
      </span>
      <span class="space-word-planet__name">${word.name}</span>
    `;
    btn.addEventListener("click", () => onPick(btn, word));
    grid.appendChild(btn);
  });

  wrap.appendChild(grid);
  area.appendChild(wrap);
  Speech.say(voiceInstruction);
}

async function onPick(btn, word) {
  if (busy) return;
  Audio.click();

  if (word.letter !== target.letter) {
    btn.classList.add("shake", "space-word-planet--bad");
    Audio.wrong();
    await Speech.say(`Попробуй ещё раз. Что начинается на букву ${LETTER_VOICE[target.letter]}?`);
    setTimeout(() => btn.classList.remove("shake", "space-word-planet--bad"), 450);
    return;
  }

  busy = true;
  btn.classList.add("space-word-planet--correct", "bounce");
  Audio.correct();
  await Speech.say(`${word.name}. Начинается на букву ${LETTER_VOICE[target.letter]}!`);
  round++;
  if (round >= ROUNDS_NEEDED) {
    setTimeout(() => onComplete?.(), 350);
  } else {
    setTimeout(() => startRound(), 650);
  }
}

export const SpacePlanetsGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    round = 0;
    startRound();
  },

  help() {
    if (target) Speech.say(`Что начинается на букву ${LETTER_VOICE[target.letter]}?`);
  },

  destroy() {
    busy = true;
    target = null;
    lastInstruction = "";
    if (area) area.innerHTML = "";
  },
};
