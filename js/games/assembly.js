import { Audio } from "../audio.js";
import { Speech } from "../speech.js";
import { Progress } from "../progress.js";

const hint = "Возьми деталь внизу и перетащи её на такой же контур.";

export class AssemblyGame {
  constructor(config) {
    this.config = config;
  }

  get icon() {
    const { parts, viewBox } = this.config;
    return `<svg viewBox="${viewBox}" class="tractor-art" aria-hidden="true">${parts.map(([,svg]) => svg).join("")}</svg>`;
  }

  start(area, finish) {
    const { id, parts, viewBox, name, intro, instruction, ready, success } = this.config;
    const draft = Progress.getState().puzzleDrafts[id];
    const next = this.config.afterAssembly;
    if (next && Number.isInteger(draft?.work)) {
      next(area, this, finish, draft.work);
      return;
    }
    area.dataset.assembly = id;
    area.parentElement.classList.add("tractor-mode");
    const title = document.createElement("div");
    title.className = "tractor-title";
    title.setAttribute("aria-live", "polite");
    document.getElementById("btn-back-world").after(title);
    area.innerHTML = `
      <div class="tractor-stage">
        <svg class="tractor-art" viewBox="${viewBox}" aria-label="${name}">
          ${parts.map(([name, svg]) => `<g class="tractor-slot" aria-label="${name}">${svg}</g>`).join("")}
        </svg>
      </div>
      <div class="tractor-tray"></div>`;
    const tray = area.querySelector(".tractor-tray");
    const slots = [...area.querySelectorAll(".tractor-slot")];
    const placed = new Set(draft?.placed || []);
    const order = draft?.order || parts.map((_, i) => i);
    if (!draft) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    }
    const buttons = [];
    let drag = null;
    let timer;
    let misses = 0;
    let suggested = null;

    function update() {
      title.textContent = placed.size === parts.length ? ready : `${instruction} · ${placed.size}/${parts.length}`;
    }

    function suggest(i) {
      if (suggested != null) {
        slots[suggested].classList.remove("suggested");
        buttons[suggested].classList.remove("suggested");
      }
      suggested = i;
      if (i != null) {
        slots[i].classList.add("suggested");
        buttons[i].classList.add("suggested");
      }
    }

    function startDrag(e, i) {
      if (drag || e.button !== 0 || placed.has(i)) return;
      e.preventDefault();
      const button = buttons[i];
      button.setPointerCapture(e.pointerId);
      const rect = slots[i].getBoundingClientRect();
      const ghost = button.firstElementChild.cloneNode(true);
      ghost.classList.add("tractor-ghost");
      ghost.style.width = `${rect.width}px`;
      ghost.style.height = `${rect.height}px`;
      area.append(ghost);
      button.classList.add("dragging");
      if (suggested !== i) suggest(null);
      drag = { i, pointer: e.pointerId, rect, ghost };
      Audio.click();
      move(e);
    }

    function move(e) {
      if (!drag || drag.pointer !== e.pointerId) return;
      const { i, rect, ghost } = drag;
      const x = e.clientX, y = e.clientY;
      const centerX = rect.left + rect.width / 2, centerY = rect.top + rect.height / 2;
      const margin = Math.max(19, Math.min(rect.width, rect.height) * .22);
      // The centre of a curved part (especially the fender) can be empty.
      const close = Math.hypot(x - centerX, y - centerY) < margin + Math.min(rect.width,rect.height) * .28;
      const point = new DOMPoint(x, y);
      const hits = [...slots[i].querySelectorAll("path, circle, rect")].some(shape =>
        shape.isPointInFill(point.matrixTransform(shape.getScreenCTM().inverse())));
      drag.matches = close || hits;
      slots[i].classList.toggle("near", drag.matches);
      ghost.style.left = `${(drag.matches ? centerX : x) - rect.width / 2}px`;
      ghost.style.top = `${(drag.matches ? centerY : y) - rect.height / 2}px`;
    }

    const release = e => {
      if (!drag || e.pointerId !== drag.pointer) return;
      const dropped = e.type === "pointerup";
      if (dropped) move(e);
      const { i, matches, ghost } = drag;
      drag = null;
      const button = buttons[i];
      button.classList.remove("dragging");
      slots[i].classList.remove("near");
      ghost.remove();
      if (!dropped) return;
      if (!matches) {
        Audio.wrong();
        if (++misses >= 2) {
          suggest(i);
          Speech.say("Попробуй ещё раз. Найди, куда подходит эта деталь.");
        }
        return;
      }
      suggest(null);
      misses = 0;
      Speech.stop();
      Audio.correct();
      button.disabled = true;
      slots[i].classList.add("installed");
      placed.add(i);
      update();
      if (placed.size === parts.length) {
        Progress.savePuzzle(id, next ? {work:0} : null);
        if (!next) Progress.complete(id);
        Speech.say(success);
        area.classList.add("assembled");
        timer = setTimeout(next ? () => {
          this.destroy();
          next(area, this, finish, 0);
        } : finish, 2400);
      } else {
        Progress.savePuzzle(id, { placed: [...placed], order });
      }
    };

    for (const i of order) {
      const [label, svg, style] = parts[i];
      const { x, y, width, height } = slots[i].getBBox();
      const button = document.createElement("button");
      button.setAttribute("aria-label", label);
      if (style) button.classList.add(style);
      button.innerHTML = `<svg class="tractor-art" viewBox="${x-4} ${y-4} ${width+8} ${height+8}" aria-hidden="true">${svg}</svg>`;
      button.disabled = placed.has(i);
      slots[i].classList.toggle("installed", button.disabled);
      button.onpointerdown = e => startDrag(e, i);
      button.onpointermove = move;
      button.onpointerup = button.onpointercancel = button.onlostpointercapture = release;
      tray.append(button);
      buttons[i] = button;
    }
    this.help = () => {
      const i = drag?.i ?? order.find(index => !placed.has(index));
      if (i == null) return;
      suggest(i);
      Speech.say(hint);
    };
    this.destroy = () => {
      clearTimeout(timer);
      drag = null;
      title.remove();
      delete area.dataset.assembly;
      area.classList.remove("assembled");
      area.parentElement.classList.remove("tractor-mode");
      area.replaceChildren();
      this.help = this.destroy = null;
    };
    update();
    Speech.say(draft ? hint : intro);
  }
}
