import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

const ROUNDS_NEEDED = 7;
const NUMBERS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const PLANET_COLORS = ["#74c0fc", "#ffd43b", "#ff8787", "#69db7c", "#b197fc"];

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
  const pool = near.length >= 3 ? near : NUMBERS.filter((n) => n !== answer);
  return shuffle([answer, ...shuffle(pool).slice(0, 3)]);
}

let round = 0;
let answer = 10;
let busy = false;
let area = null;
let onComplete = null;
let lastInstruction = "";

function startRound() {
  busy = false;
  answer = NUMBERS[(round * 2) % NUMBERS.length];
  const options = optionsFor(answer);
  lastInstruction = `Найди число ${NUMBER_WORDS[answer]}!`;

  document.getElementById("game-character").textContent = "🔢";
  document.getElementById("game-instruction").textContent = `Найди число ${answer}`;

  area.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "space-game space-number-planets";

  const meta = document.createElement("p");
  meta.className = "space-game__meta";
  meta.textContent = `Раунд ${round + 1} из ${ROUNDS_NEEDED}`;
  wrap.appendChild(meta);

  const grid = document.createElement("div");
  grid.className = "space-number-planets__grid";

  options.forEach((num, index) => {
    const btn = document.createElement("button");
    btn.className = "space-number-planet";
    btn.type = "button";
    btn.style.setProperty("--planet-color", PLANET_COLORS[index % PLANET_COLORS.length]);
    btn.setAttribute("aria-label", String(num));
    btn.innerHTML = `
      <span class="space-number-planet__ring"></span>
      <span class="space-number-planet__num">${num}</span>
    `;
    btn.addEventListener("click", () => onPick(btn, num));
    grid.appendChild(btn);
  });

  wrap.appendChild(grid);
  area.appendChild(wrap);
  Speech.say(lastInstruction);
}

async function onPick(btn, num) {
  if (busy) return;
  Audio.click();

  if (num !== answer) {
    btn.classList.add("shake", "space-number-planet--bad");
    Audio.wrong();
    await Speech.say(`Попробуй ещё раз. Найди число ${NUMBER_WORDS[answer]}.`);
    setTimeout(() => btn.classList.remove("shake", "space-number-planet--bad"), 450);
    return;
  }

  busy = true;
  btn.classList.add("space-number-planet--correct", "bounce");
  Audio.correct();
  await Speech.say(`Число ${NUMBER_WORDS[answer]}! Правильно!`);
  round++;
  if (round >= ROUNDS_NEEDED) {
    setTimeout(() => onComplete?.(), 350);
  } else {
    setTimeout(() => startRound(), 650);
  }
}

export const SpaceNumberPlanetsGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    round = 0;
    startRound();
  },

  help() {
    if (answer) Speech.say(`Найди число ${NUMBER_WORDS[answer]}!`);
  },

  destroy() {
    busy = true;
    if (area) area.innerHTML = "";
  },
};
