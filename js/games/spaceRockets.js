import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

const ROUNDS_NEEDED = 6;

const LETTERS = [
  "А",
  "О",
  "У",
  "И",
  "М",
  "С",
  "К",
  "Т",
  "П",
  "Р",
  "Л",
  "В",
];

const ROCKET_COLORS = ["#ff6b6b", "#4dabf7", "#ffd43b", "#69db7c", "#cc5de8", "#ff922b"];

const LETTER_VOICE = {
  А: "а",
  О: "о",
  У: "у",
  И: "и",
  М: "эм",
  С: "эс",
  К: "ка",
  Т: "тэ",
  П: "пэ",
  Р: "эр",
  Л: "эль",
  В: "вэ",
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function rocketSvg(color) {
  return `
    <svg class="space-rocket__svg" viewBox="0 0 140 180" aria-hidden="true">
      <path d="M70 10 C42 32 34 76 42 126 L98 126 C106 76 98 32 70 10 Z" fill="${color}" stroke="#1b1b2f" stroke-width="4"/>
      <circle cx="70" cy="62" r="18" fill="#dff7ff" stroke="#1b1b2f" stroke-width="4"/>
      <path d="M43 112 L18 146 L48 138 Z" fill="#ffd166" stroke="#1b1b2f" stroke-width="4" stroke-linejoin="round"/>
      <path d="M97 112 L122 146 L92 138 Z" fill="#ffd166" stroke="#1b1b2f" stroke-width="4" stroke-linejoin="round"/>
      <path d="M54 126 L70 170 L86 126 Z" fill="#ff922b" stroke="#1b1b2f" stroke-width="4" stroke-linejoin="round"/>
    </svg>
  `;
}

let round = 0;
let target = null;
let busy = false;
let area = null;
let onComplete = null;
let lastInstruction = "";

function startRound() {
  busy = false;
  const optionCount = round < 2 ? 2 : round < 4 ? 3 : 4;
  target = LETTERS[round % LETTERS.length];
  const decoys = shuffle(LETTERS.filter((letter) => letter !== target)).slice(0, optionCount - 1);
  const options = shuffle([target, ...decoys]);
  lastInstruction = `Найди букву ${target}!`;
  const voiceInstruction = `Найди букву ${LETTER_VOICE[target]}!`;

  document.getElementById("game-character").textContent = "🚀";
  document.getElementById("game-instruction").textContent = lastInstruction;

  area.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "space-game space-rockets";

  const meta = document.createElement("p");
  meta.className = "space-game__meta";
  meta.textContent = `Раунд ${round + 1} из ${ROUNDS_NEEDED}`;
  wrap.appendChild(meta);

  const sky = document.createElement("div");
  sky.className = "space-rockets__sky";

  options.forEach((letter, index) => {
    const btn = document.createElement("button");
    btn.className = "space-rocket";
    btn.type = "button";
    btn.setAttribute("aria-label", `Буква ${letter}`);
    btn.innerHTML = `${rocketSvg(ROCKET_COLORS[index % ROCKET_COLORS.length])}<span class="space-rocket__letter">${letter}</span>`;
    btn.addEventListener("click", () => onPick(btn, letter));
    sky.appendChild(btn);
  });

  wrap.appendChild(sky);
  area.appendChild(wrap);
  Speech.say(voiceInstruction);
}

async function onPick(btn, letter) {
  if (busy) return;
  Audio.click();

  if (letter !== target) {
    btn.classList.add("shake", "space-rocket--bad");
    Audio.wrong();
    await Speech.say(`Попробуй ещё раз. Найди букву ${LETTER_VOICE[target]}.`);
    setTimeout(() => btn.classList.remove("shake", "space-rocket--bad"), 450);
    return;
  }

  busy = true;
  btn.classList.add("space-rocket--fly", "bounce");
  Audio.correct();
  await Speech.say(`Буква ${LETTER_VOICE[letter]}! Ракета взлетает!`);
  round++;
  if (round >= ROUNDS_NEEDED) {
    setTimeout(() => onComplete?.(), 350);
  } else {
    setTimeout(() => startRound(), 650);
  }
}

export const SpaceRocketsGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    round = 0;
    startRound();
  },

  help() {
    if (target) Speech.say(`Найди букву ${LETTER_VOICE[target]}!`);
  },

  destroy() {
    busy = true;
    target = null;
    lastInstruction = "";
    if (area) area.innerHTML = "";
  },
};
