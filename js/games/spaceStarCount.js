import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

const ROUNDS_NEEDED = 6;
const NUMBERS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

const NUMBER_WORDS = {
  10: "десять",
  11: "одиннадцать",
  12: "двенадцать",
  13: "тринадцать",
  14: "четырнадцать",
  15: "пятнадцать",
  16: "шестнадцать",
  17: "семнадцать",
  18: "восемнадцать",
  19: "девятнадцать",
  20: "двадцать",
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function optionsFor(answer) {
  const near = [answer - 2, answer - 1, answer + 1, answer + 2].filter((n) => n >= 10 && n <= 20);
  const decoys = shuffle(near.length >= 2 ? near : NUMBERS.filter((n) => n !== answer)).slice(0, 2);
  return shuffle([answer, ...decoys]);
}

let round = 0;
let answer = 10;
let busy = false;
let area = null;
let onComplete = null;
let lastInstruction = "";

function startRound() {
  busy = false;
  answer = NUMBERS[round % NUMBERS.length];
  const options = optionsFor(answer);
  lastInstruction = "Сколько звёзд в созвездии?";

  document.getElementById("game-character").textContent = "🌟";
  document.getElementById("game-instruction").textContent = lastInstruction;

  area.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "space-game space-star-count";

  const meta = document.createElement("p");
  meta.className = "space-game__meta";
  meta.textContent = `Раунд ${round + 1} из ${ROUNDS_NEEDED}`;
  wrap.appendChild(meta);

  const board = document.createElement("div");
  board.className = "space-star-count__board";

  const sky = document.createElement("div");
  sky.className = "space-star-count__sky";
  Array.from({ length: answer }, (_, index) => {
    const star = document.createElement("span");
    star.className = index < 10 ? "space-count-star space-count-star--base" : "space-count-star";
    star.textContent = "★";
    star.style.setProperty("--delay", `${index * 0.025}s`);
    sky.appendChild(star);
  });
  board.appendChild(sky);

  const choices = document.createElement("div");
  choices.className = "space-number-choices";
  options.forEach((num) => {
    const btn = document.createElement("button");
    btn.className = "space-number-choice";
    btn.type = "button";
    btn.textContent = String(num);
    btn.setAttribute("aria-label", String(num));
    btn.addEventListener("click", () => onPick(btn, num));
    choices.appendChild(btn);
  });
  board.appendChild(choices);

  wrap.appendChild(board);
  area.appendChild(wrap);
  Speech.say(lastInstruction);
}

async function onPick(btn, num) {
  if (busy) return;
  Audio.click();

  if (num !== answer) {
    btn.classList.add("shake", "space-number-choice--bad");
    Audio.wrong();
    await Speech.say(`Попробуй ещё раз. Сколько звёзд?`);
    setTimeout(() => btn.classList.remove("shake", "space-number-choice--bad"), 450);
    return;
  }

  busy = true;
  btn.classList.add("space-number-choice--correct", "bounce");
  Audio.correct();
  await Speech.say(`${NUMBER_WORDS[answer]} звёзд! Правильно!`);
  round++;
  if (round >= ROUNDS_NEEDED) {
    setTimeout(() => onComplete?.(), 350);
  } else {
    setTimeout(() => startRound(), 650);
  }
}

export const SpaceStarCountGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    round = 0;
    startRound();
  },

  help() {
    Speech.say(lastInstruction || "Сколько звёзд в созвездии?");
  },

  destroy() {
    busy = true;
    if (area) area.innerHTML = "";
  },
};
