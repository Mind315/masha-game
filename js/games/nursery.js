import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { fishSvg } from "./seaFish.js";
import { shuffle } from "./seaChoices.js";
import { scenery, jar, flakes } from "./reefArt.js";

const fish = [
  ["Красная", "#fa5353"], ["Жёлтая", "#ffda32"], ["Синяя", "#3f79f9"],
  ["Зелёная", "#58db65"], ["Фиолетовая", "#b57aff"], ["Оранжевая", "#ff922c"],
].map(([name, hex], id) => ({name, hex, id, art: fishSvg({body: {hex}, tail: {hex}})}));
const steps = [
  ["Укрась морское дно", "Укрась морское дно! Перенеси картинки на их места."],
  ["Покорми рыбок", "Покорми шесть рыбок! Перетащи корм из баночки в воду."],
  ["Лопай пузырьки", "Лопай цветные пузырьки! У каждой рыбки их пять."],
  ["По пять стуков", "Постучи по каждой икринке пять раз. Внутри прячется малёк!"],
  ["Найди маму", "Помоги малышам найти своих мам! Перенеси каждого малька к рыбке такого же цвета."],
];
const ending = "Молодец, Машенька! Все малыши нашли своих мам!";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function add(parent, cls, art, label) {
  const item = document.createElement(label ? "button" : "div");
  item.className = cls;
  if (label) {
    item.type = "button";
    item.setAttribute("aria-label", label);
  }
  if (art) item.innerHTML = art;
  parent.append(item);
  return item;
}

function center(node) {
  const {left, top, width, height} = node.getBoundingClientRect();
  return {x: left + width/2, y: top + height/2};
}

export const Nursery = {
  icon: fish[5].art + fish[1].art,
  start(area, complete) {
    const layout = area.parentElement;
    layout.classList.add("nursery-mode");
    const title = document.createElement("div");
    title.className = "reef-title";
    document.getElementById("btn-help").before(title);
    const root = add(area, "reef");
    const status = add(root, "reef-status", "<span></span><b></b>");
    const score = status.lastChild;
    score.setAttribute("aria-live", "polite");
    const bed = add(root, "reef-bed");
    const field = add(root, "reef-field");
    const tray = add(root, "reef-tray");
    const school = shuffle(fish);
    const timers = new Set();
    let stage = 0, progress, locked, drag, selected;

    function later(fn, ms) {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    }
    function clear() {
      timers.forEach(id => clearTimeout(id));
      timers.clear();
      release();
      select(null);
      field.replaceChildren();
      tray.replaceChildren();
    }
    function showScore() {
      score.textContent = progress + " / " + (stage === 2 ? 30 : 6);
    }
    function advance() {
      progress++;
      showScore();
      if (progress !== (stage === 2 ? 30 : 6)) return;
      locked = true;
      if (stage < 4) {
        later(() => { stage++; startStep(); }, 1150);
      } else {
        title.textContent = "Все малыши с мамами!";
        root.classList.add("reef-finale");
        Speech.say(ending);
        const chest = bed.children[4];
        for (let i = 0; i < 16; i++) {
          const star = add(chest, "reef-star", "★");
          star.style.setProperty("--drift", (Math.random() * 84 - 64) + "vw");
          star.style.animationDelay = i * .19 + "s";
        }
        later(complete, 6800);
      }
    }

    function source(id, art, name) {
      const item = add(tray, "reef-source", art, name);
      item.dataset.id = id;
      item.onclick = e => {
        if (e.detail !== 0 || locked) return;
        if (stage === 1) feed(center(field));
        else select(item);
      };
      return item;
    }
    function decorate() {
      scenery.forEach(([name, art], id) => {
        const spot = add(field, "reef-target reef-slot", art, "Место для картинки «" + name + "»");
        spot.dataset.id = id;
        spot.onclick = () => match(spot);
        add(bed, "reef-decor", art);
      });
      shuffle([...scenery.keys()]).forEach(i => source(i, scenery[i][1], scenery[i][0]));
    }

    function mother(parent, f, interactive = false) {
      const node = add(parent, "reef-mother", f.art, interactive ? f.name + " рыбка" : null);
      node.dataset.id = f.id;
      node.style.setProperty("--delay", (-Math.random() * 4) + "s");
      return node;
    }
    function feed(point) {
      const hungry = [...field.querySelectorAll(".reef-mother:not(.eating)")];
      if (!hungry.length) return;
      const distance = node => {
        const p = center(node);
        return Math.hypot(point.x - p.x, point.y - p.y);
      };
      const mom = hungry.sort((a,b) => distance(a) - distance(b))[0];
      mom.classList.add("eating");
      const box = field.getBoundingClientRect();
      const meal = add(field, "reef-food", flakes);
      const x = Math.max(25, Math.min(box.width - 25, point.x - box.left));
      const y = Math.max(15, Math.min(box.height - 65, point.y - box.top));
      meal.style.left = x + "px";
      meal.style.top = y + "px";
      const p = center(mom);
      const faceRight = x > box.width / 2;
      mom.classList.toggle("face-right", faceRight);
      const dx = box.left + x - p.x + (faceRight ? -1 : 1) * mom.offsetWidth * .4;
      const dy = box.top + y + 40 - p.y;
      const near = `translate(${dx}px,${dy}px)`;
      mom.animate([{transform:"none"}, {transform:near,offset:.46}, {transform:near,offset:.62},
        {transform:"none"}], { duration: reduced() ? 200 : 1450, easing:"ease-in-out" });
      Audio.gulp();
      later(() => {
        meal.remove();
        mom.classList.add("happy");
        Audio.peck();
        advance();
      }, reduced() ? 140 : 840);
    }

    function bubbles(f) {
      const lane = add(field, "diver-lane");
      const mom = mother(lane, f);
      let popped = 0;
      function spawn() {
        const bubble = add(lane, "reef-bubble", "", f.name + " рыбка, пузырёк " + (popped + 1));
        bubble.style.setProperty("--tint", f.hex);
        bubble.style.animationDuration = 4 + Math.random() * 2 + "s";
        bubble.onclick = () => {
          if (bubble.disabled || locked) return;
          bubble.disabled = true;
          bubble.classList.add("burst");
          Audio.gulp();
          popped++;
          meter.children[popped - 1].classList.add("filled");
          if (popped === 5) mom.classList.add("happy");
          later(() => {
            bubble.remove();
            if (popped < 5) spawn();
          }, 350);
          advance();
        };
      }
      const meter = add(lane, "reef-meter", "<i></i>".repeat(5));
      spawn();
    }

    function hatch(f) {
      const roe = add(field, "reef-roe", f.art + '<span class="reef-meter">' + "<i></i>".repeat(5) + "</span>",
        f.name + " икринка");
      roe.style.setProperty("--tint", f.hex);
      let hits = 0;
      roe.onclick = () => {
        if (roe.disabled || locked) return;
        roe.querySelectorAll("i")[hits++].classList.add("filled");
        roe.style.setProperty("--clarity", hits / 5);
        if (!reduced()) {
          roe.getAnimations().forEach(a => a.cancel());
          roe.animate([{scale:".88"}, {scale:"1.08"}, {scale:"1"}], 240);
        }
        if (hits === 5) {
          roe.disabled = true;
          roe.classList.add("hatched");
          Audio.chirp();
          advance();
        } else Audio.peck();
      };
    }

    function families() {
      school.forEach(f => {
        const mom = mother(field, f, true);
        mom.classList.add("reef-target");
        mom.onclick = () => match(mom);
      });
      shuffle(school).forEach(f => source(f.id, f.art, "Малёк. " + f.name + " рыбка"));
    }

    function startStep() {
      clear();
      locked = false;
      progress = 0;
      root.dataset.stage = stage + 1;
      title.textContent = steps[stage][0];
      status.firstChild.textContent = `Этап ${stage + 1} из 5`;
      showScore();
      tray.hidden = stage === 2 || stage === 3;
      if (stage === 0) decorate();
      if (stage === 1) {
        school.forEach(f => mother(field, f));
        source("jar", jar, "Корм для рыбок");
      }
      if (stage === 2) school.forEach(bubbles);
      if (stage === 3) school.forEach(hatch);
      if (stage === 4) families();
      Speech.say(steps[stage][1]);
    }

    function select(item) {
      selected?.classList.remove("chosen");
      selected = item;
      selected?.classList.add("chosen");
    }
    function match(spot) {
      if (!selected || locked || spot.disabled) return;
      if (selected.dataset.id !== spot.dataset.id) {
        Audio.wrong();
        spot.classList.add("shake");
        later(() => spot.classList.remove("shake"), 430);
        return;
      }
      spot.disabled = selected.disabled = true;
      if (stage === 4) {
        add(spot, "reef-baby", selected.innerHTML);
        spot.classList.add("happy");
      }
      Audio.correct();
      select(null);
      advance();
    }
    function release() {
      if (!drag) return;
      const {id, ghost} = drag;
      drag = null;
      ghost.remove();
      if (root.hasPointerCapture(id)) root.releasePointerCapture(id);
    }
    function drop(point) {
      if (stage === 1) {
        const box = field.getBoundingClientRect();
        if (point.y < box.top - 20 || point.y > box.bottom + 25) return;
        select(null);
        feed(point);
        return;
      }
      const spots = [...field.querySelectorAll(".reef-target:enabled")];
      const distance = item => {
        const p = center(item);
        return Math.hypot(p.x - point.x, p.y - point.y);
      };
      const closest = spots.sort((a,b) => distance(a) - distance(b))[0];
      if (closest && distance(closest) < closest.offsetWidth * .78 + 12) match(closest);
    }
    root.onpointerdown = e => {
      if (locked || drag || e.button !== 0 || tray.hidden) return;
      const button = e.target.closest(".reef-source:enabled");
      if (!button) {
        if (stage === 1 && selected) drop({x:e.clientX, y:e.clientY});
        return;
      }
      select(button);
      Audio.click();
      root.setPointerCapture(e.pointerId);
      const ghost = add(root, "reef-ghost", stage === 1 ? flakes : button.innerHTML);
      ghost.hidden = true;
      drag = {id:e.pointerId, x:e.clientX, y:e.clientY, ghost};
    };
    root.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      if (drag.ghost.hidden && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      const box = root.getBoundingClientRect();
      drag.ghost.hidden = false;
      drag.ghost.style.left = e.clientX - box.left + "px";
      drag.ghost.style.top = e.clientY - box.top + "px";
    };
    root.onpointerup = e => {
      if (drag?.id !== e.pointerId) return;
      const moved = !drag.ghost.hidden || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= 6;
      release();
      if (moved) drop({x:e.clientX, y:e.clientY});
    };
    root.onpointercancel = root.onlostpointercapture = e => {
      if (drag?.id !== e.pointerId) return;
      release();
      select(null);
    };
    this.help = () => {
      if (locked) return;
      Speech.say(steps[stage][1]);
      const item = selected || tray.querySelector(":enabled");
      const spot = item && field.querySelector(`.reef-target[data-id="${item.dataset.id}"]`);
      const target = field.querySelector(".reef-bubble:enabled, .reef-roe:enabled");
      for (const node of [item, spot, target]) {
        if (!node) continue;
        node.classList.add("reef-hint");
        later(() => node.classList.remove("reef-hint"), 2100);
      }
    };
    this.destroy = () => {
      clear();
      root.remove();
      title.remove();
      layout.classList.remove("nursery-mode");
      this.help = this.destroy = null;
    };
    startStep();
  },
};
