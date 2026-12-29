import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { Progress } from "../progress.js";

export function drawing(figure, preview = false) {
  const { points, colors: [light, dark, ink] } = figure;
  const segments = points.map(([, , curve], i) => {
    const [x, y] = points[(i + 1) % points.length];
    return `${curve} ${x} ${y}`;
  });
  const outline = `M${points[0][0]} ${points[0][1]} ${segments.join(" ")}Z`;
  const id = preview ? figure.id : "active";
  const svg = `
    <svg viewBox="0 0 1200 620" preserveAspectRatio="${preview ? "xMidYMid meet" : "none"}" aria-hidden="true">
      <defs>
        <linearGradient id="skin-${id}" x2="0" y2="1">
          <stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/>
        </linearGradient>
        <clipPath id="mask-${id}"><path d="${outline}"/></clipPath>
      </defs>
      <g class="dino-color">
        <ellipse cx="580" cy="573" rx="340" ry="22" fill="#418673" opacity=".12"/>
        ${figure.behind || ""}
        <g clip-path="url(#mask-${id})">
          <path d="${outline}" fill="url(#skin-${id})"/>
          ${figure.details}
        </g>
        <path d="${outline}" fill="none" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
      </g>
      <g class="dino-lines" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"></g>
    </svg>`;
  return { svg, segments };
}

export function albumCard(figure, index) {
  const done = Progress.isComplete(figure.id);
  const steps = Progress.drawingSteps(figure);
  const content = done
    ? `${drawing(figure, true).svg}<span>⭐ ${figure.name}</span>`
    : `<span class="dino-egg">${index + 1}</span>${steps ? `<span>${steps} / ${figure.points.length}</span>` : ""}`;
  return `<button class="dino-card" data-game="${figure.id}" style="--egg:${figure.egg || figure.colors[0]};--egg-text:${figure.eggText || "#253650"}"
    aria-label="${done ? figure.name : "Рисунок " + (index + 1)}">${content}</button>`;
}

export class DotGame {
  constructor(figure) {
    this.figure = figure;
  }

  start(area, finish) {
    const { figure } = this;
    const { points } = figure;
    const { svg, segments } = drawing(figure);
    area.parentElement.classList.add("dino-mode");
    area.innerHTML = `<div class="dino-board">${svg}</div>`;
    const board = area.querySelector(".dino-board");
    if (figure.smallDots) board.classList.add("small-dots");
    board.style.setProperty("--stroke", figure.colors[2]);
    const task = document.createElement("button");
    task.className = "dino-task";
    task.setAttribute("aria-live", "polite");
    document.getElementById("btn-back-world").after(task);
    const lines = board.querySelector(".dino-lines");
    let next = Progress.drawingSteps(figure);
    task.innerHTML = `Найди <b>${next + 1}</b>`;
    let misses = 0;
    let timer;

    function draw(i) {
      const [x, y] = points[i];
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M${x} ${y} ${segments[i]}`);
      path.setAttribute("pathLength", "1");
      lines.append(path);
    }

    function prompt() {
      if (next < points.length) {
        Speech.say(`Найди число ${Speech.numberWord(next + 1).toLowerCase()}!`);
      }
    }

    function choose(i) {
      if (i < next) return;
      if (i !== next) {
        Audio.wrong();
        if (++misses >= 2) buttons[next].classList.add("dino-hint");
        prompt();
        return;
      }
      Audio.correct();
      buttons[i].disabled = true;
      buttons[i].classList.remove("dino-hint");
      if (i > 0) draw(i - 1);
      next++;
      Progress.saveDrawingSteps(figure, next);
      misses = 0;
      if (next < points.length) {
        task.querySelector("b").textContent = next + 1;
        prompt();
        return;
      }
      draw(i);
      board.classList.add("finished");
      task.textContent = `${figure.name}!`;
      task.disabled = true;
      Speech.say(`Получился ${figure.name.toLowerCase()}!`);
      timer = setTimeout(finish, 3200);
    }

    const buttons = points.map(([x, y], i) => {
      const button = document.createElement("button");
      button.className = "dino-dot";
      button.style.left = `${100 * x / 1200}%`;
      button.style.top = `${100 * y / 620}%`;
      button.textContent = i + 1;
      button.onclick = () => choose(i);
      button.disabled = i < next;
      if (i > 0 && i < next) draw(i - 1);
      board.append(button);
      return button;
    });
    this.help = task.onclick = () => {
      if (next < buttons.length) buttons[next].classList.add("dino-hint");
      prompt();
    };
    this.destroy = () => {
      clearTimeout(timer);
      task.remove();
      area.parentElement.classList.remove("dino-mode");
      area.replaceChildren();
      this.help = null;
      this.destroy = null;
    };
    if (next) prompt();
    else Speech.say("Соедини точки по порядку. Начни с единицы!");
  }
}
