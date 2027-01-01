import { engine } from "./cityRailArt.js";
import { Audio } from "../audio.js";
import { Speech } from "../speech.js";
import { later, highlight } from "./forest.js";
import { shuffle } from "./forestObjects.js";

const labels = {
  large:"Большое колесо", medium:"Среднее колесо", small:"Маленькое колесо",
  roof:"Крыша", window:"Окно", bell:"Колпак", chimney:"Труба", boiler:"Котёл", light:"Фара",
};

const hose = `<svg viewBox="0 0 120 90" aria-hidden="true">
  <path d="M118 86Q47 107 81 49" stroke="#1b5367" stroke-width="21" fill="none"/>
  <path d="M118 86Q47 107 81 49" stroke="#51c58a" stroke-width="13" fill="none"/>
  <path d="M33 8L96 54L81 74L18 29Z" fill="#ffb632" stroke="#713f32" stroke-width="4"/>
  <path d="M32 2L58 17L31 51L7 31Z" fill="#60c5fb" stroke="#215488" stroke-width="5"/>
  <path d="M54 55L47 76L66 82L78 62" fill="#ed7340" stroke="#713f32" stroke-width="4"/>
</svg>`;

function near(box,x,y,extra=16) {
  return x >= box.left-extra && x <= box.right+extra && y >= box.top-extra && y <= box.bottom+extra;
}

export function garage(area, wheels, done) {
  const panel = document.createElement("section");
  panel.className = "rail-garage";
  panel.innerHTML = `<div class="garage-title" aria-live="polite"></div>
    <div class="garage-bay">
      <svg class="garage-lamps" viewBox="0 0 360 44" aria-hidden="true">
        ${[38,322].map(x => `<g transform="translate(${x} 0)">
          <path d="M0 0V15" stroke="#26465e" stroke-width="4"/>
          <circle cy="25" r="10" fill="#ffffbf"/>
          <path d="M-21 25L-9 12H9L21 25Z" stroke="#71442c" stroke-width="2" fill="#ffb143"/>
        </g>`).join("")}
      </svg>
      <div class="garage-loco">
      <svg viewBox="0 0 280 220" aria-hidden="true">${engine}</svg>
    </div></div>
    <div class="garage-tray"><div class="garage-bin">⬇ Ящик</div></div>`;
  area.append(panel);
  const title = panel.querySelector(".garage-title");
  const loco = panel.querySelector(".garage-loco");
  const tray = panel.querySelector(".garage-tray");
  const bin = tray.firstElementChild;
  const rod = loco.querySelector(".rail-rod");
  if (wheels) rod.style.visibility = "hidden";
  let phase = "remove";
  let drag = null;
  let voice;
  const parts = [...loco.querySelectorAll(wheels ? "[data-wheel]" : "[data-piece]")].map(node => {
    const id = node.dataset.wheel || node.dataset.piece;
    const {x,y,width,height} = node.getBBox();
    const slot = document.createElement("div");
    slot.className = "garage-slot broken";
    slot.dataset.id = id;
    slot.setAttribute("aria-label", labels[id]);
    slot.style.cssText = `left:${x/2.8}%;top:${y/2.2}%;width:${width/2.8}%;height:${height/2.2}%`;
    slot.innerHTML = '<svg viewBox="0 0 40 40"><path d="M13 1L22 14L12 21L26 27L23 39" fill="none" stroke="#fff" stroke-width="7"/><path d="M13 1L22 14L12 21L26 27L23 39" fill="none" stroke="#912522" stroke-width="4"/></svg>';
    loco.append(slot);
    const spare = document.createElement("div");
    spare.className = "garage-spare";
    spare.dataset.id = id;
    spare.setAttribute("aria-label",labels[id]);
    const size = wheels ? 84 : Math.max(width,height)+12;
    spare.innerHTML = `<svg viewBox="${x+(width-size)/2} ${y+(height-size)/2} ${size} ${size}" stroke="#143654" stroke-width="5" stroke-linejoin="round">${node.outerHTML}</svg>`;
    node.classList.add("worn");
    return {node, slot, spare};
  });

  function announce(text, speech) {
    title.textContent = text;
    voice = speech;
    Speech.say(voice);
  }
  announce(wheels ? "Сними колёса" : "Сними детали", wheels ?
    "Перетащи старые колёса в ящик." : "Сними сломанные детали и положи их в ящик.");

  function install() {
    phase = "install";
    tray.replaceChildren(...shuffle(parts).map(p=>p.spare));
    announce(wheels ? "Поставь новые колёса" : "Поставь новые детали", wheels ?
      "Поставь новые колёса на свои места." : "Перетащи новые детали на паровоз.");
  }

  function wash() {
    phase = "wash";
    panel.classList.add("washing");
    tray.innerHTML = `<div class="garage-hose" aria-label="Шланг">${hose}</div>`;
    for (const [x,y] of [[53,52],[72,115],[59,176],[140,145],[188,78],[226,146]]) {
      const stain = document.createElement("div");
      stain.className = "garage-mud";
      stain.style.cssText = `left:${x/2.8}%;top:${y/2.2}%`;
      stain.innerHTML = '<svg viewBox="0 0 60 60"><path fill="#854825" d="M12 16Q15 0 28 13T46 19Q60 18 51 35T32 48Q24 62 16 45T12 16"/><circle cx="7" cy="12" r="4" fill="#a86637"/><circle cx="49" cy="50" r="5" fill="#a86637"/></svg>';
      loco.append(stain);
    }
    announce("Смой грязь шлангом", "Возьми шланг и смой все пятнышки с паровоза!");
  }

  function finish() {
    phase = "done";
    Audio.correct();
    title.textContent = wheels ? "Чисто!" : "Как новенький!";
    later(() => { panel.remove(); done(); }, 950);
  }

  function clean(x,y) {
    const spots = [...loco.querySelectorAll(".garage-mud")];
    for (const spot of spots) {
      const box = spot.getBoundingClientRect();
      if (!near(box,x,y,Math.max(14,box.width*.35))) continue;
      spot.className = "garage-spark";
      spot.textContent = "✨";
      Audio.gulp();
      later(()=>spot.remove(),550);
    }
    if (!loco.querySelector(".garage-mud")) {
      release();
      finish();
    }
  }

  function move(e) {
    if (!drag || drag.pointer !== e.pointerId) return;
    const {clientX:x,clientY:y} = e;
    const bounds = panel.getBoundingClientRect();
    drag.ghost.style.left = (x-bounds.left)+"px";
    drag.ghost.style.top = (y-bounds.top)+"px";
    if (phase === "wash") {
      const distance = Math.hypot(x-drag.x,y-drag.y);
      const n = Math.max(1,Math.ceil(distance/12));
      for (let i=1;i<=n && drag;i++) clean(drag.x+(x-drag.x)*i/n,drag.y+(y-drag.y)*i/n);
      if (drag) Object.assign(drag,{x,y});
    }
  }

  function release() {
    if (!drag) return;
    drag.ghost.remove();
    drag.part?.node.classList.remove("lifting");
    drag.source.classList.remove("held");
    drag.destination?.classList.remove("drop-here");
    drag = null;
  }

  panel.onpointerdown = e => {
    if (drag || phase === "done" || e.button !== 0) return;
    const source = e.target.closest(".broken,.garage-spare,.garage-hose");
    if (!source) return;
    e.preventDefault();
    panel.setPointerCapture(e.pointerId);
    const part = parts.find(p=>p.slot.dataset.id === source.dataset.id);
    const destination = phase === "wash" ? null : phase === "remove" ? bin : part.slot;
    const ghost = document.createElement("div");
    ghost.className = "garage-ghost " + phase;
    ghost.innerHTML = part ? part.spare.innerHTML : hose;
    panel.append(ghost);
    source.classList.add("held");
    if (phase === "remove") part.node.classList.add("lifting");
    destination?.classList.add("drop-here");
    drag = {source,ghost,destination,part,pointer:e.pointerId,x:e.clientX,y:e.clientY};
    move(e);
    Audio.click();
  };
  panel.onpointermove = move;
  panel.onpointercancel = panel.onlostpointercapture = e => {
    if (drag?.pointer === e.pointerId) release();
  };
  panel.onpointerup = e => {
    if (drag?.pointer !== e.pointerId) return;
    const {destination,part} = drag;
    if (phase === "wash") {
      move(e);
      release();
      return;
    }
    release();
    if (!near(destination.getBoundingClientRect(),e.clientX,e.clientY,24)) {
      highlight(destination);
      return;
    }
    Audio.railClack();
    if (phase === "remove") {
      part.slot.className = "garage-slot vacant";
      part.node.classList.replace("worn","missing");
      bin.textContent = `⬇ Ящик · ${loco.querySelectorAll(".vacant").length}/${parts.length}`;
      if (!loco.querySelector(".broken")) install();
    } else {
      part.node.classList.remove("missing");
      part.slot.remove();
      part.spare.style.visibility = "hidden";
      if (!loco.querySelector(".vacant")) {
        rod.style.visibility = "";
        if (wheels) { Audio.correct(); wash(); }
        else finish();
      }
    }
  };
  return () => {
    if (phase === "done") return;
    Speech.say(voice);
    if (phase === "wash") {
      highlight(panel.querySelector(".garage-hose"));
      highlight(loco.querySelector(".garage-mud"));
    } else {
      const part = parts.find(p=>p.slot.isConnected && (phase === "install" || p.slot.classList.contains("broken")));
      highlight(part.slot);
      highlight(phase === "remove" ? bin : part.spare);
    }
  };
}
