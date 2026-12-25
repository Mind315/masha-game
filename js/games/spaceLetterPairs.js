import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

const ROUNDS_NEEDED = 7;
const LETTERS = ["А", "О", "У", "И", "М", "С", "К", "Т", "П", "Р", "Л", "В"];
const COLORS = ["#74c0fc", "#ffd43b", "#ff8787", "#69db7c", "#b197fc"];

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

let round = 0;
let target = "А";
let busy = false;
let area = null;
let onComplete = null;
let lastInstruction = "";

function startRound() {
  busy = false;
  target = LETTERS[round % LETTERS.length];
  const decoys = shuffle(LETTERS.filter((letter) => letter !== target)).slice(0, 2);
  const options = shuffle([target, ...decoys]);
  lastInstruction = `Найди такую же букву ${LETTER_VOICE[target]}!`;

  document.getElementById("game-character").textContent = "🛰️";
  document.getElementById("game-instruction").textContent = `Найди такую же букву ${target}`;

  area.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "space-game space-letter-pairs";

  const meta = document.createElement("p");
  meta.className = "space-game__meta";
  meta.textContent = `Раунд ${round + 1} из ${ROUNDS_NEEDED}`;
  wrap.appendChild(meta);

  const board = document.createElement("div");
  board.className = "space-letter-pairs__board";

  const sample = document.createElement("div");
  sample.className = "space-letter-satellite";
  sample.innerHTML = `
    <span class="space-letter-satellite__dish"></span>
    <span class="space-letter-satellite__body">${target}</span>
  `;
  board.appendChild(sample);

  const choices = document.createElement("div");
  choices.className = "space-letter-pairs__choices";
  options.forEach((letter, index) => {
    const btn = document.createElement("button");
    btn.className = "space-letter-choice";
    btn.type = "button";
    btn.style.setProperty("--letter-color", COLORS[index % COLORS.length]);
    btn.textContent = letter;
    btn.setAttribute("aria-label", `Буква ${letter}`);
    btn.addEventListener("click", () => onPick(btn, letter));
    choices.appendChild(btn);
  });
  board.appendChild(choices);

  wrap.appendChild(board);
  area.appendChild(wrap);
  Speech.say(lastInstruction);
}

async function onPick(btn, letter) {
  if (busy) return;
  Audio.click();

  if (letter !== target) {
    btn.classList.add("shake", "space-letter-choice--bad");
    Audio.wrong();
    await Speech.say(`Попробуй ещё раз. Найди букву ${LETTER_VOICE[target]}.`);
    setTimeout(() => btn.classList.remove("shake", "space-letter-choice--bad"), 450);
    return;
  }

  busy = true;
  btn.classList.add("space-letter-choice--correct", "bounce");
  Audio.correct();
  await Speech.say(`Такая же буква ${LETTER_VOICE[target]}!`);
  round++;
  if (round >= ROUNDS_NEEDED) {
    setTimeout(() => onComplete?.(), 350);
  } else {
    setTimeout(() => startRound(), 650);
  }
}

export const SpaceLetterPairsGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    round = 0;
    startRound();
  },

  help() {
    Speech.say(lastInstruction || "Найди такую же букву!");
  },

  destroy() {
    busy = true;
    if (area) area.innerHTML = "";
  },
};
