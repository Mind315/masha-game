import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { hen, chick, egg, nest, grains, sack, bucket, basket, shells } from "./yardArt.js";

const steps = [
  ["Покорми курочек", "Покорми курочек! Перетащи зёрнышки из мешка на травку.", sack],
  ["Напои курочек", "Напои курочек! Перетащи ведёрко с водой на травку.", bucket],
  ["Собери яички", "Курочки снесли яички! Перетащи их в корзинку.", basket(0)],
  ["Постучи по 6 раз", "Постучи по каждому яичку шесть раз!", chick],
];
const count = 6;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
function shuffle(list) {
  const result = list.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function position(el, x, y) {
  el.style.left = x * 100 + "%";
  el.style.top = y * 100 + "%";
}
function make(parent, type, className, html = "") {
  const node = document.createElement(type);
  node.className = className;
  node.innerHTML = html;
  parent.append(node);
  return node;
}

export const ChickenYard = {
  icon: hen(1),

  start(area, finish) {
    area.parentElement.classList.add("yard-mode");
    const header = document.createElement("div");
    header.className = "yard-title";
    document.getElementById("btn-help").before(header);
    const yard = make(area, "section", "yard");
    const track = make(yard, "div", "yard-track", steps.map(([, , picture]) =>
      `<span>${picture}</span>`).join(""));
    const score = make(track, "b", "yard-score");
    score.setAttribute("aria-live", "polite");
    const plot = make(yard, "div", "yard-plot");
    const dock = make(yard, "button", "yard-dock");
    const timers = new Set();
    const order = shuffle(Array.from({ length: count }, (_, i) => i));
    let stage = 0, done, birds, locked, drag, selected;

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
      cancelDrag();
      select(null);
      plot.replaceChildren();
    }
    function completeOne() {
      score.textContent = `${++done} / ${count}`;
      if (done !== count) return;
      locked = true;
      if (stage === 3) {
        header.textContent = "Шесть цыплят!";
        later(() => Speech.say("Смотри! Вылупились шесть цыплят!"), 480);
        later(finish, 5600);
      } else {
        later(() => { stage++; startStep(); }, 1150);
      }
    }

    // One roaming area per bird keeps idle birds apart in both orientations.
    function home(i, wander = false) {
      const cols = plot.clientWidth < plot.clientHeight ? 2 : 3;
      const jitter = () => wander ? (Math.random() - .5) * .38 : 0;
      return [(i % cols + .5 + jitter()) / cols,
        (Math.floor(i / cols) + .5 + jitter()) / (count / cols)];
    }
    function walk(bird, initial = false) {
      if (bird.assigned) return;
      const [x,y] = home(bird.i, true);
      const duration = 1000 + Math.random() * 1500;
      bird.node.style.setProperty("--travel", initial ? "0s" : duration + "ms");
      bird.node.classList.toggle("leftward", x < bird.x);
      bird.x = x;
      bird.y = y;
      position(bird.node, x, y);
      later(() => walk(bird), initial ? Math.random() * 500 + 50 : duration + Math.random() * 400);
    }
    function serve(x, y) {
      const w = plot.clientWidth, h = plot.clientHeight;
      const hungry = birds.filter(b => !b.assigned);
      if (!hungry.length) return;
      const distance = b => Math.hypot((b.x - x) * w, (b.y - y) * h);
      const bird = hungry.sort((a,b) => distance(a) - distance(b))[0];
      bird.assigned = true;
      const node = bird.node;
      const size = node.offsetWidth;
      const water = stage === 1;
      const food = make(plot, "div", "yard-serving", water ? bucket : grains);
      const fx = clamp(x, .32 * size / w, 1 - .32 * size / w);
      const fy = clamp(y, .76 * size / h, 1 - .19 * size / h);
      position(food, fx, fy);
      const left = fx < .5;
      const travel = clamp(280 + distance(bird) * .88, 350, 1100);
      node.classList.toggle("leftward", left);
      node.classList.add("running");
      node.style.setProperty("--travel", travel + "ms");
      position(node, fx + (left ? 1 : -1) * size * .49 / w, fy - size * .31 / h);
      Audio.click();
      later(() => {
        node.classList.remove("running");
        node.classList.add("pecking");
        food.classList.add("consumed");
        const sound = () => water ? Audio.gulp() : Audio.peck();
        sound();
        later(sound, 330);
        later(() => {
          node.classList.remove("pecking");
          node.classList.add("satisfied");
          food.remove();
          node.style.setProperty("--travel", "850ms");
          const [hx, hy] = home(bird.i);
          const destination = water ? (fx < .5 ? -.35 : 1.35) : hx;
          node.classList.toggle("leftward", destination < fx);
          position(node, destination, hy);
          if (water) later(() => node.remove(), 900);
          completeOne();
        }, 860);
      }, travel);
    }

    function lay(bird) {
      const button = make(bird.node, "button", "yard-egg", egg);
      button.setAttribute("aria-label", `Яичко ${bird.i + 1}`);
      Audio.click();
    }
    function collect(button) {
      if (button.disabled) return;
      button.disabled = true;
      button.classList.add("collected");
      button.parentElement.classList.add("satisfied");
      dock.innerHTML = basket(done + 1);
      Audio.correct();
      completeOne();
    }
    function hatch(i) {
      const button = make(plot, "button", "yard-hatch", `
        <span class="yard-nest">${nest}</span>
        <span class="yard-chick">${chick}</span>
        <span class="yard-shell">${egg}</span>
        <span class="yard-taps">${"<i></i>".repeat(count)}</span>`);
      let taps = 0;
      button.setAttribute("aria-label", `Яичко ${i+1}. Постучи шесть раз`);
      function knock() {
        if (button.disabled || locked) return;
        const shell = button.querySelector(".yard-shell");
        button.querySelectorAll("i")[taps].classList.add("filled");
        taps++;
        button.setAttribute("aria-label", `Яичко ${i+1}. ${taps} из ${count}`);
        if (taps < count) {
          Audio.peck();
          shell.querySelectorAll(".yard-crack")[taps-1].classList.add("visible");
          shell.getAnimations().forEach(a => a.cancel());
          shell.animate([{transform:"rotate(-6deg) scale(.93)"},{transform:"rotate(5deg)"},{transform:"none"}], 210);
        } else {
          button.disabled = true;
          button.setAttribute("aria-label", "Цыплёнок");
          shell.innerHTML = shells.join("");
          button.classList.add("hatched");
          Audio.chirp();
          completeOne();
        }
      }
      button.onpointerdown = e => {
        if (e.button === 0) knock();
      };
      button.onclick = e => {
        if (e.detail === 0) knock();
      };
    }

    function startStep() {
      clear();
      done = 0;
      locked = false;
      yard.dataset.step = stage + 1;
      header.textContent = steps[stage][0];
      score.textContent = "0 / 6";
      [...track.querySelectorAll(":scope > span")].forEach((el, i) => {
        el.classList.toggle("current", i === stage);
        el.classList.toggle("past", i < stage);
      });
      dock.hidden = stage === 3;
      dock.innerHTML = steps[stage][2];
      dock.setAttribute("aria-label", ["Мешок с зерном", "Ведёрко с водой", "Корзинка", "Цыплята"][stage]);
      Speech.say(steps[stage][1]);
      if (stage === 3) {
        for (let i = 0; i < count; i++) hatch(i);
        return;
      }
      birds = order.map((color, i) => {
        const node = make(plot, "div", "yard-hen", `
          ${stage === 2 ? '<span class="yard-nest">' + nest + '</span>' : ""}
          <span class="yard-bird">${hen(color)}</span>`);
        const bird = { node, i, x: Math.random() };
        if (stage < 2) walk(bird, true);
        else position(node, ...home(i));
        return bird;
      });
      if (stage === 2) {
        shuffle(birds).forEach((bird, i) => later(() => lay(bird), 500 + i * 780));
      }
    }

    function select(button) {
      selected?.classList.remove("chosen");
      selected = button;
      selected?.classList.add("chosen");
      dock.classList.toggle("receiving", !!button && stage === 2);
    }
    function cancelDrag() {
      if (!drag) return;
      drag.ghost.remove();
      drag.button.classList.remove("dragging");
      if (yard.hasPointerCapture(drag.id)) yard.releasePointerCapture(drag.id);
      drag = null;
    }
    function drop(button, x, y) {
      const field = plot.getBoundingClientRect();
      if (stage < 2) {
        if (y < field.top - 15 || y > yard.getBoundingClientRect().bottom) return;
        const source = dock.getBoundingClientRect();
        if (y >= source.top && x >= source.left && x <= source.right) return;
        select(null);
        serve((x - field.left) / field.width, (y - field.top) / field.height);
      } else {
        const box = dock.getBoundingClientRect();
        if (y < box.top - box.height * .45 || Math.abs(x - box.left - box.width/2) > box.width) return;
        select(null);
        collect(button);
      }
    }
    yard.onpointerdown = e => {
      if (stage === 3 || locked || drag || e.button !== 0) return;
      const button = e.target.closest("button:enabled");
      if (!button || (stage === 2 && button === dock)) {
        if (selected) drop(selected, e.clientX, e.clientY);
        return;
      }
      select(button);
      yard.setPointerCapture(e.pointerId);
      const ghost = make(yard, "div", "yard-ghost", [grains, bucket, egg][stage]);
      ghost.hidden = true;
      drag = {button, ghost, id: e.pointerId, x: e.clientX, y: e.clientY};
    };
    yard.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6 && drag.ghost.hidden) return;
      drag.button.classList.add("dragging");
      drag.ghost.hidden = false;
      const box = yard.getBoundingClientRect();
      position(drag.ghost, (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
    };
    yard.onpointerup = e => {
      if (drag?.id !== e.pointerId) return;
      const {button, ghost} = drag;
      const moved = !ghost.hidden || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= 6;
      cancelDrag();
      if (moved) drop(button, e.clientX, e.clientY);
    };
    yard.onlostpointercapture = yard.onpointercancel = e => {
      if (drag?.id === e.pointerId) {
        cancelDrag();
        select(null);
      }
    };
    yard.onclick = e => {
      if (e.detail !== 0 || locked || stage === 3) return;
      const button = e.target.closest("button");
      if (stage < 2 && button === dock) serve(.25 + Math.random() * .5, .4 + Math.random() * .4);
      if (stage === 2 && button?.matches(".yard-egg:enabled")) collect(button);
    };

    const resize = new ResizeObserver(() => {
      if (stage === 2) birds.forEach(b => position(b.node, ...home(b.i)));
      if (stage === 0) birds.filter(b => b.node.classList.contains("satisfied"))
        .forEach(b => position(b.node, ...home(b.i)));
    });
    this.help = () => {
      if (locked) return;
      Speech.say(steps[stage][1]);
      const target = stage < 2 || selected ? dock :
        plot.querySelector(".yard-egg:enabled, .yard-hatch:enabled");
      target?.animate([{scale: "1"}, {scale: "1.14"}, {scale: "1"}], {duration: 650, iterations: 2});
    };
    this.destroy = () => {
      resize.disconnect();
      clear();
      header.remove();
      yard.remove();
      area.parentElement.classList.remove("yard-mode");
      this.help = this.destroy = null;
    };
    startStep();
    resize.observe(plot);
  },
};
