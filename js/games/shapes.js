import { highlight, feedback, later } from "./forest.js";
import { shuffle } from "./forestObjects.js";
import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

const SHAPES = [
  {
    name: "круг",
    voice: "Круг",
    svg: '<circle cx="50" cy="50" r="38"/>',
  },
  {
    name: "квадрат",
    voice: "Квадрат",
    svg: '<rect x="12" y="12" width="76" height="76" rx="6"/>',
  },
  {
    name: "треугольник",
    voice: "Треугольник",
    svg: '<polygon points="50,10 90,88 10,88"/>',
  },
  {
    name: "прямоугольник",
    voice: "Прямоугольник",
    svg: '<rect x="8" y="25" width="84" height="50" rx="6"/>',
  },
  {
    name: "ромб",
    voice: "Ромб",
    svg: '<polygon points="50,5 84,50 50,95 16,50"/>',
  },
  {
    name: "звезда",
    voice: "Звезда",
    svg: '<polygon points="50,8 61,38 94,38 67,58 78,90 50,70 22,90 33,58 6,38 39,38"/>',
  },
  {
    name: "овал",
    voice: "Овал",
    svg: '<ellipse cx="50" cy="50" rx="28" ry="40"/>',
  },
  {
    name: "шестиугольник",
    voice: "Шестиугольник",
    svg: '<polygon points="50,8 88,28 88,72 50,92 12,72 12,28"/>',
  },
];

const COLORS = [
  { name: "красный", star: "красную", fill: "#f13936" },
  { name: "синий", star: "синюю", fill: "#2465ea" },
  { name: "жёлтый", star: "жёлтую", fill: "#ffda19" },
  { name: "зелёный", star: "зелёную", fill: "#22b552" },
  { name: "фиолетовый", star: "фиолетовую", fill: "#963cda" },
  { name: "оранжевый", star: "оранжевую", fill: "#ff8517" },
];

const SIMPLE_ROUNDS = 3;
let rounds = [];
let round = 0;
let instruction = "";
let answer = null;
let onComplete = null;
let area = null;
let busy = false;

function startRound() {
  const { target, color } = rounds[round];
  const shapes = [target, ...shuffle(SHAPES.filter(s => s !== target))];
  const colors = shuffle(COLORS);
  const options = [];
  if (color) {
    // Every shape appears in both colors, so neither clue alone is enough.
    const other = colors.find(c => c !== color);
    for (const shape of shapes.slice(0, 3)) {
      options.push({ shape, paint: color }, { shape, paint: other });
    }
  } else {
    shapes.slice(0, 6).forEach((shape, i) => options.push({ shape, paint: colors[i] }));
  }

  const star = target.name === "звезда";
  const adjective = color ? (star ? color.star : color.name) + " " : "";
  instruction = `Найди ${adjective}${star ? "звезду" : target.name}!`;
  document.getElementById("game-character").textContent = "🦊";
  document.getElementById("game-instruction").textContent = `${round + 1}/${rounds.length} · ${instruction}`;

  area.innerHTML = "";
  area.style.position = "relative";

  const grid = document.createElement("div");
  grid.className = "shapes-grid";
  area.appendChild(grid);
  shuffle(options).forEach(({ shape, paint }) => {
    const btn = document.createElement("button");
    btn.className = "shape-btn";
    const label = shape.name === "звезда"
      ? paint.star.replace(/ую$/, "ая").replace(/юю$/, "яя") + " звезда"
      : paint.name + " " + shape.name;
    btn.setAttribute("aria-label", color ? label : shape.voice);
    if (shape === target && (!color || paint === color)) answer = btn;
    btn.innerHTML = `<svg class="shape-svg" fill="${paint.fill}" viewBox="0 0 100 100">${shape.svg}</svg>`;
    btn.addEventListener("click", () => onPick(btn, shape));
    grid.appendChild(btn);
  });

  Speech.say(instruction);
}

function onPick(btn, shape) {
  if (busy) return;
  busy = true;

  if (btn === answer) {
    btn.classList.add("bounce");
    Audio.correct();
    feedback(`${shape.voice}! Правильно!`, () => {
      round++;
      if (round >= rounds.length) onComplete?.();
      else {
        busy = false;
        startRound();
      }
    });
  } else {
    btn.classList.add("shake");
    Audio.wrong();
    Speech.say(instruction);
    later(() => {
      btn.classList.remove("shake");
      busy = false;
    }, 410);
  }
}

export const ShapesGame = {
  start(gameArea, completeCb) {
    area = gameArea;
    onComplete = completeCb;
    const colors = shuffle(COLORS);
    rounds = shuffle(SHAPES).slice(0, SIMPLE_ROUNDS + 3).map((target, i) => ({
      target,
      color: i < SIMPLE_ROUNDS ? null : colors[i - SIMPLE_ROUNDS],
    }));
    round = 0;
    busy = false;
    startRound();
  },

  help() {
    if (busy) return;
    highlight(answer);
    Speech.say(instruction);
  },

  destroy() {
    busy = true;
    answer = null;
    if (area) area.innerHTML = "";
  },
};
