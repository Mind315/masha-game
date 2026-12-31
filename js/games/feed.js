import { feedback, later, keypad, highlight } from "./forest.js";
import { shuffle } from "./forestObjects.js";
import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

// Row-major positions in the 4 × 4 portrait sheet.
const ANIMALS = [
  { name: "жираф", feed: "жирафа", hungry: "голодный" },
  { name: "слон", feed: "слона", hungry: "голодный" },
  { name: "лисичка", feed: "лисичку", hungry: "голодная" },
  { name: "панда", feed: "панду", hungry: "голодная" },
  { name: "зайчик", feed: "зайчика", hungry: "голодный" },
  { name: "лев", feed: "льва", hungry: "голодный" },
  { name: "бегемот", feed: "бегемота", hungry: "голодный" },
  { name: "зебра", feed: "зебру", hungry: "голодная" },
  { name: "котик", feed: "котика", hungry: "голодный" },
  { name: "собачка", feed: "собачку", hungry: "голодная" },
  { name: "мишка", feed: "мишку", hungry: "голодный" },
  { name: "сова", feed: "сову", hungry: "голодная" },
  { name: "обезьянка", feed: "обезьянку", hungry: "голодная" },
  { name: "белочка", feed: "белочку", hungry: "голодная" },
  { name: "ёжик", feed: "ёжика", hungry: "голодный" },
].map((animal, index) => ({ ...animal, x: (index % 4) * 100 / 3, y: Math.floor(index / 4) * 100 / 3 }));

const LETTERS = { А: "а", Б: "бэ", В: "вэ", Г: "гэ", Д: "дэ", Е: "е", Ё: "ё" };
const LETTER_KEYS = Object.keys(LETTERS).join("");

function pickTasks() {
  const numbers = Array.from({ length: 20 }, (_, i) => String(i + 1));
  const first = shuffle(numbers).slice(0, 5);
  const second = shuffle(numbers.filter(n => Number(n) >= 10 && !first.includes(n))).slice(0, 5);
  return [...first, ...second, ...shuffle(LETTER_KEYS).slice(0, 5)];
}

let round = 0;
let target = "";
let animal = null;
let tasks = [];
let animals = [];
let onComplete = null;
let area = null;
let busy = false;
let inputEl = null;
let lastInstruction = "";

function fedText(a) {
  const title = a.name[0].toUpperCase() + a.name.slice(1);
  const done = a.hungry === "голодная" ? "накормлена" : "накормлен";
  return `${title} ${done}! Молодец!`;
}

function startRound() {
  busy = false;
  animal = animals[round];
  target = tasks[round];
  const letter = LETTERS[target];
  lastInstruction = letter
    ? `Найди букву ${letter}!`
    : `Чтобы накормить ${animal.feed}, напиши ${Speech.numberWord(Number(target)).toLowerCase()}`;

  document.getElementById("game-character").textContent = "🥕";
  document.getElementById("game-instruction").textContent = `${round + 1}/${tasks.length} · Накорми ${animal.feed}!`;

  area.innerHTML = "";
  area.style.position = "relative";

  const wrap = document.createElement("div");
  wrap.className = "feed-layout";
  wrap.innerHTML = `
    <div class="feed-animal-card">
      <div class="feed-animal-img" role="img" aria-label="${animal.name}" style="background-position:${animal.x}% ${animal.y}%"></div>
    </div>
    <div class="feed-task">
      <p class="feed-task-text">${target}</p>
      <input
        class="feed-input"
        type="text"
        inputmode="none"
        maxlength="${letter ? 1 : 2}"
        autocomplete="off"
        aria-label="${letter ? "Выбери букву" : "Введи число"}"
        placeholder="?"
      />
      <p class="feed-round">${letter ? "Выбери букву" : "Введи число"}</p>
    </div>
  `;
  area.appendChild(wrap);

  inputEl = wrap.querySelector(".feed-input");
  inputEl.addEventListener("input", onInput);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") checkAnswer();
  });

  keypad(inputEl, () => busy, letter ? LETTER_KEYS : undefined);

  Speech.say(lastInstruction);
}

function onInput() {
  if (busy || !inputEl) return;
  area.querySelector(".forest-hint")?.classList.remove("forest-hint");
  inputEl.value = LETTERS[target]
    ? inputEl.value.toUpperCase().replace(/[^АБВГДЕЁ]/g, "").slice(0, 1)
    : inputEl.value.replace(/\D/g, "").slice(0, 2);
  if (inputEl.value.length === target.length) checkAnswer();
}

function checkAnswer() {
  if (busy || !inputEl?.value) return;
  if (inputEl.value === target) {
    busy = true;
    Audio.correct();
    const card = area.querySelector(".feed-animal-card");
    card?.classList.add("feed-animal-card--happy", "bounce");
    inputEl.classList.add("feed-input--ok");
    inputEl.blur();

    feedback(fedText(animal), () => {
      round++;
      if (round >= tasks.length) {
        later(() => onComplete?.(), 400);
      } else {
        later(() => startRound(), 600);
      }
    });
  } else {
    busy = true;
    inputEl.readOnly = true;
    Audio.wrong();
    inputEl.classList.add("shake", "feed-input--bad");
    Speech.say(LETTERS[target] ? lastInstruction : `Попробуй ещё раз. Напиши ${Speech.numberWord(Number(target)).toLowerCase()}.`);
    later(() => {
      inputEl.classList.remove("shake", "feed-input--bad");
      busy = false;
      inputEl.readOnly = false;
      inputEl.value = "";
      inputEl.focus();
    }, 450);
  }
}

export const FeedGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    round = 0;
    busy = false;
    tasks = pickTasks();
    animals = shuffle(ANIMALS);
    startRound();
  },

  help() {
    if (busy) return;
    if (lastInstruction) {
      Speech.say(lastInstruction);
      const key = target.startsWith(inputEl.value) ? target[inputEl.value.length] : "⌫";
      highlight([...area.querySelectorAll(".forest-keys button")].find(btn => btn.textContent === key));
      inputEl.focus({ preventScroll: true });
    }
  },

  destroy() {
    busy = true;
    inputEl = null;
    if (area) area.innerHTML = "";
  },
};
