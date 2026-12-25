import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { Progress } from "../progress.js";


const palette = [
  ["Красный", "#f44747"], ["Оранжевый", "#ff8c26"],
  ["Жёлтый", "#ffdc35"], ["Зелёный", "#58bd47"],
  ["Голубой", "#75d7ff"], ["Синий", "#3767d8"],
  ["Фиолетовый", "#9955d9"], ["Розовый", "#ff91bf"],
  ["Коричневый", "#995538"], ["Чёрный", "#302f38"],
];
const match = "А теперь найди такой же цветной кусочек!";
const paint = "Выбери краску и нажми туда, где хочешь раскрасить.";

function pieceMarkup([name, color, path, details = ""]) {
  return `<g class="cow-part" aria-label="${name}">
    <path data-paint fill="${color}" d="${path}"/>
    <g class="cow-details">${details}</g>
  </g>`;
}

function shuffledIndexes(pieces) {
  const order = pieces.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export class PicturePuzzle {
  constructor(id, name, object, location, pieces, scene) {
    this.picture = { id, name, object, location, pieces, scene };
  }

  start(area, finish) {
    const { id, name, object, location, pieces, scene } = this.picture;
    const intro = `Собери ${object}! Нажми на белый кусочек.`;
    area.parentElement.classList.add("cow-mode");
    const prompt = document.createElement("div");
    prompt.className = "cow-prompt";
    prompt.setAttribute("aria-live", "polite");
    document.getElementById("btn-back-world").after(prompt);

    const draft = Progress.getState().puzzleDrafts[id] || { placed: [], fills: {} };
    draft.order ??= shuffledIndexes(pieces);
    const placed = new Set(draft.placed);
    const total = pieces.length;
    const history = [];
    let selected = -1;
    let misses = 0;
    let color = null;
    let painting = false;
    let timer;

    area.innerHTML = `
      <div class="cow-stage">
        <svg class="cow-picture" viewBox="0 0 900 700" aria-label="${name}">
          <g class="meadow">${scene}</g>
          <g class="cow-body">${pieces.map(pieceMarkup).join("")}</g>
        </svg>
      </div>
      <aside class="cow-tools"></aside>`;
    const picture = area.querySelector(".cow-picture");
    const tools = area.querySelector(".cow-tools");
    const parts = [...picture.querySelectorAll(".cow-part")];
    const regions = [...picture.querySelectorAll("[data-paint]")];
    const tray = [];

    function save() {
      draft.placed = [...placed];
      Progress.savePuzzle(id, draft);
    }

    function updatePrompt() {
      prompt.textContent = painting ? "Раскрась картинку" :
        placed.size === total ? `${name} готова!` :
        `${selected < 0 ? "Выбери кусочек" : "Найди такой же"} · ${placed.size}/${total}`;
    }

    function select(i) {
      if (placed.has(i) || painting) return;
      if (selected !== -1) {
        parts[selected].classList.remove("chosen");
        tray[selected].classList.remove("suggested");
      }
      selected = i;
      misses = 0;
      parts[i].classList.add("chosen");
      Audio.click();
      updatePrompt();
      if (placed.size === 0) Speech.say(match);
    }

    function tryPiece(i) {
      if (painting || placed.has(i)) return;
      if (selected < 0) {
        Speech.say(`Сначала выбери белый кусочек на ${location}.`);
        return;
      }
      if (i !== selected) {
        Audio.wrong();
        if (++misses >= 2) tray[selected].classList.add("suggested");
        Speech.say("Поищи ещё. У кусочка должна быть такая же форма.");
        return;
      }
      Speech.stop();
      Audio.correct();
      placed.add(i);
      selected = -1;
      parts[i].classList.remove("empty", "chosen");
      parts[i].classList.add("placed");
      tray[i].disabled = true;
      save();
      updatePrompt();
      if (placed.size === total) {
        Speech.say(`${name} готова! Теперь выбери краску и раскрась картинку.`);
        timer = setTimeout(startPainting, 1900);
      }
    }

    function startPuzzle() {
      tools.className = "cow-tools cow-tray";
      for (const i of draft.order) {
        const part = parts[i];
        const { x, y, width, height } = part.getBBox();
        const button = document.createElement("button");
        button.setAttribute("aria-label", pieces[i][0]);
        button.innerHTML = `<svg viewBox="${x-6} ${y-6} ${width+12} ${height+12}" aria-hidden="true">
          ${pieceMarkup(pieces[i])}</svg>`;
        button.disabled = placed.has(i);
        button.onclick = () => tryPiece(i);
        tools.append(button);
        tray[i] = button;
        if (!placed.has(i)) {
          part.classList.add("empty");
          part.onclick = () => select(i);
        }
      }
      updatePrompt();
      Speech.say(intro);
    }

    const startPainting = () => {
      painting = true;
      updatePrompt();
      picture.classList.add("coloring");
      tools.className = "cow-tools cow-paints";
      tools.innerHTML = `
        <div class="cow-palette"></div>
        <div class="cow-actions">
          <button class="cow-undo" aria-label="Отменить заливку">↶</button>
          <button class="cow-reset">Заново</button>
          <button class="cow-done">✓ Готово</button>
        </div>`;
      const undo = tools.querySelector(".cow-undo");
      const done = tools.querySelector(".cow-done");
      const paints = tools.querySelector(".cow-palette");
      for (const [name, hex] of palette) {
        const swatch = document.createElement("button");
        swatch.setAttribute("aria-label", name);
        swatch.setAttribute("aria-pressed", "false");
        swatch.style.setProperty("--paint", hex);
        swatch.onclick = () => {
          paints.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
          swatch.setAttribute("aria-pressed", "true");
          color = hex;
          Audio.click();
        };
        paints.append(swatch);
      }

      function fill(i, hex) {
        if (hex) draft.fills[i] = hex;
        else delete draft.fills[i];
        regions[i].style.fill = hex || "white";
        undo.disabled = !history.length;
        done.disabled = !Object.keys(draft.fills).length;
        save();
      }

      undo.disabled = true;
      done.disabled = !Object.keys(draft.fills).length;
      regions.forEach((region, i) => {
        region.style.fill = draft.fills[i] || "white";
        region.onclick = () => {
          if (!color) return Speech.say(paint);
          if (draft.fills[i] === color) return;
          history.push([i, draft.fills[i]]);
          fill(i, color);
          Audio.click();
          if (history.length === 3) Speech.say("Когда закончишь, нажми на галочку!");
        };
      });
      undo.onclick = () => {
        if (history.length) fill(...history.pop());
      };
      tools.querySelector(".cow-reset").onclick = () => {
        if (!confirm("Начать пазл заново? Текущая раскраска сотрётся.")) return;
        Progress.savePuzzle(id, null);
        this.destroy();
        this.start(area, finish);
      };
      done.onclick = () => {
        done.disabled = true;
        Progress.savePuzzle(id, null);
        finish();
      };
    };
    this.help = () => {
      if (painting) return Speech.say(color ? "Когда закончишь, нажми на галочку!" : paint);
      if (placed.size === total) return;
      if (selected < 0) return Speech.say(intro);
      tray[selected].classList.add("suggested");
      Speech.say(match);
    };
    this.destroy = () => {
      clearTimeout(timer);
      prompt.remove();
      area.parentElement.classList.remove("cow-mode");
      area.replaceChildren();
      this.help = this.destroy = null;
    };
    if (placed.size === total) {
      startPainting();
      Speech.say(paint);
    } else startPuzzle();
  }
}
