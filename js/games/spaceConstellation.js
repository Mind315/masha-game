import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

const ROUNDS = ["МА", "АМ", "СО", "ОС", "РА", "УР"];
const EXTRA_LETTERS = ["А", "О", "У", "И", "М", "С", "К", "Т", "П", "Р", "Л", "В"];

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

function spellLetters(letters) {
  return letters.map((letter) => LETTER_VOICE[letter] || letter).join(", ");
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let round = 0;
let target = [];
let picked = [];
let busy = false;
let area = null;
let onComplete = null;
let lastInstruction = "";

function startRound() {
  busy = false;
  picked = [];
  target = ROUNDS[round].split("");
  const decoys = shuffle(EXTRA_LETTERS.filter((letter) => !target.includes(letter))).slice(0, 3);
  const options = shuffle([...target, ...decoys]);
  lastInstruction = `Собери ${target.join("")}. Нажми ${target[0]}, потом ${target[1]}.`;
  const voiceInstruction = `Собери ${target.join("")}. Нажми ${spellLetters(target)}.`;

  document.getElementById("game-character").textContent = "✨";
  document.getElementById("game-instruction").textContent = `Собери созвездие ${target.join("")}`;

  area.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "space-game space-constellation";

  const meta = document.createElement("p");
  meta.className = "space-game__meta";
  meta.textContent = `Раунд ${round + 1} из ${ROUNDS.length}`;
  wrap.appendChild(meta);

  const board = document.createElement("div");
  board.className = "space-constellation__board";

  const slots = document.createElement("div");
  slots.className = "space-constellation__slots";
  target.forEach((letter, index) => {
    const slot = document.createElement("span");
    slot.className = "space-constellation__slot";
    slot.dataset.index = String(index);
    slot.textContent = "★";
    slots.appendChild(slot);
  });
  board.appendChild(slots);

  const field = document.createElement("div");
  field.className = "space-constellation__field";
  options.forEach((letter) => {
    const btn = document.createElement("button");
    btn.className = "space-star-btn";
    btn.type = "button";
    btn.textContent = letter;
    btn.setAttribute("aria-label", `Буква ${letter}`);
    btn.addEventListener("click", () => onPick(btn, letter));
    field.appendChild(btn);
  });
  board.appendChild(field);

  wrap.appendChild(board);
  area.appendChild(wrap);
  Speech.say(voiceInstruction);
}

async function onPick(btn, letter) {
  if (busy || btn.classList.contains("space-star-btn--used")) return;
  const expected = target[picked.length];
  Audio.click();

  if (letter !== expected) {
    btn.classList.add("shake", "space-star-btn--bad");
    Audio.wrong();
    await Speech.say(`Сейчас нужна буква ${LETTER_VOICE[expected]}.`);
    setTimeout(() => btn.classList.remove("shake", "space-star-btn--bad"), 450);
    return;
  }

  picked.push(letter);
  btn.classList.add("space-star-btn--used", "bounce");
  Audio.correct();

  const slot = area.querySelector(`.space-constellation__slot[data-index="${picked.length - 1}"]`);
  if (slot) {
    slot.textContent = letter;
    slot.classList.add("space-constellation__slot--filled");
  }

  if (picked.length < target.length) {
    Speech.say(`Буква ${LETTER_VOICE[letter]}. Теперь ${LETTER_VOICE[target[picked.length]]}.`);
    return;
  }

  busy = true;
  await Speech.say(`Получилось ${target.join("")}!`);
  round++;
  if (round >= ROUNDS.length) {
    setTimeout(() => onComplete?.(), 350);
  } else {
    setTimeout(() => startRound(), 700);
  }
}

export const SpaceConstellationGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    round = 0;
    startRound();
  },

  help() {
    if (target.length) Speech.say(`Собери ${target.join("")}. Нажми ${spellLetters(target)}.`);
  },

  destroy() {
    busy = true;
    picked = [];
    target = [];
    lastInstruction = "";
    if (area) area.innerHTML = "";
  },
};
