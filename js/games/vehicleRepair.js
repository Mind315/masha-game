import { Audio } from "../audio.js";
import { later } from "./forest.js";
import { shuffle } from "./forestObjects.js";

const glass = "#9ce3ff";
const tyre = `<circle r="33" fill="#26354a"/><circle r="22" fill="#758da7" stroke="#d7efff"/>
  <circle r="9" fill="#ffb52e"/><path d="M0-15h1M0 15h1M-15 0h1M15 0h1" stroke="white" stroke-width="5"/>`;
const truckBase = `<rect x="14" y="115" width="370" height="33" rx="8" fill="#394862"/>
  <rect x="208" y="136" width="82" height="26" rx="7" fill="#bdcbd5"/>`;
const wheels = [52,126,200,335].map(x=>["Колесо",x,151,66,66,tyre]);
const body = ["Кузов",130,77,229,88,`<path d="M-113-40H113V42H-96Z" fill="#ffae24"/>
  <path d="M-85-25L-75 28M-45-25V28M-7-25V28M31-25V28M69-25V28" stroke="#d37a13" stroke-width="9"/>
  <rect x="-115" y="-44" width="230" height="13" rx="4" fill="#ffda59"/>`];
const cab = ["Кабина",319,70,128,112,`<path d="M-62 51V-45Q-62-55-52-55H20L59 3V51Z" fill="#148be8"/>
  <path d="M-44-41H12L38-4H-44Z" fill="${glass}"/><path d="M-27-4L-4-41" stroke="#fff"/>
  <rect x="35" y="14" width="27" height="16" rx="4" fill="#fff799"/><path d="M-45 12H-24"/>`];
const hull = `<path d="M14 92H390L343 169H54Z" fill="#e7553a"/>
  <path d="M32 130H366L344 169H54Z" fill="#15538c"/><path d="M22 109H378" stroke="#fff" stroke-width="10"/>`;
const fittings = [
  ["Труба",89,57,51,70,'<path d="M-18 34V-31H18V34" fill="#ffb62e"/><rect x="-25" y="-34" width="50" height="17" rx="3" fill="#e54842"/>'],
  ["Рубка",201,55,131,75,`<rect x="-57" y="-26" width="114" height="62" fill="#fff1d2"/><rect x="-64" y="-37" width="128" height="15" rx="5" fill="#ffb435"/><path d="M-43 4H43" stroke="#398fbb" stroke-width="24" stroke-dasharray="23 8"/>`],
  ["Флажок",321,51,64,80,'<path d="M-28 39V-38H28L9-18L28 1H-28" fill="#ff5342"/>'],
];
const patches = [
  ["Круг",103,128,54,54,'<circle r="26" fill="#fadb4b"/>'],
  ["Квадрат",201,128,51,51,'<rect x="-25" y="-25" width="50" height="50" rx="5" fill="#80df98"/>'],
  ["Треугольник",295,128,62,54,'<path d="M0-26L30 26H-30Z" fill="#ff9ace"/>'],
];
const wrap = content => `<g stroke="#17334c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${content}</g>`;
const tile = ([name,x,y,w,h,art]) => `<svg viewBox="${-w/2-3} ${-h/2-3} ${w+6} ${h+6}" aria-hidden="true">${wrap(art)}</svg>`;

export function repair(shop, sea, second, announce, done) {
  const patch = sea && !second;
  const parts = sea ? (patch ? patches : fittings) : (second ? [...wheels,body,cab] : wheels);
  const scene = document.createElement("div");
  scene.className = "repair-board";
  const fixed = sea ? hull : truckBase;
  const permanent = sea ? (patch ? fittings : []) : (second ? [] : [body,cab]);
  scene.innerHTML = `<svg viewBox="0 0 400 190" aria-hidden="true">${wrap(fixed+permanent.map(([,x,y,,,art])=>`<g transform="translate(${x} ${y})">${art}</g>`).join(""))}</svg>`;
  const tray = document.createElement("div");
  tray.className = "repair-tray";
  shop.classList.add("repairing");
  shop.append(scene,tray);
  let drag, count=0;
  const slots = parts.map(part=>{
    const [name,x,y,w,h] = part;
    const slot = document.createElement("button");
    slot.className = "repair-slot broken-part";
    slot.style.cssText = `left:${x/4}%;top:${y/1.9}%;width:${(w+6)/4}%;height:${(h+6)/1.9}%`;
    slot.dataset.part = name;
    slot.setAttribute("aria-label","Снять: "+name);
    slot.innerHTML = tile(part);
    slot.onclick = ()=>{
      if (slot.disabled) return;
      slot.disabled = true;
      slot.className = "repair-slot gap-part";
      slot.setAttribute("aria-label",name);
      if (!patch) Audio.railClack();
      if (++count === parts.length) supply();
    };
    scene.append(slot);
    return slot;
  });

  function supply() {
    announce(patch ? "Подбери заплатки" : second ? "Поставь детали" : "Поставь колёса",
      patch ? "Перетащи заплатки на дырочки такой же формы." :
      sea ? "Перетащи новые детали на корабль." : second ? "Перетащи новые детали на грузовик!" : "Поставь новые колёса на свои места.");
    tray.replaceChildren();
    for (const part of shuffle(parts)) {
      const spare = document.createElement("button");
      spare.className = "repair-spare";
      spare.innerHTML = tile(part);
      spare.dataset.part = part[0];
      spare.setAttribute("aria-label",part[0]);
      tray.append(spare);
      spare.onpointerdown = e=>{
        if (drag || e.button !== 0 || spare.disabled) return;
        e.preventDefault();
        spare.setPointerCapture(e.pointerId);
        const targets=slots.filter(s=>s.classList.contains("gap-part") && s.dataset.part===part[0]);
        targets.forEach(s=>s.classList.add("ready"));
        const ghost = document.createElement("div");
        ghost.className = "repair-ghost";
        ghost.innerHTML = spare.innerHTML;
        shop.append(ghost);
        drag = {ghost,targets,id:e.pointerId};
        spare.classList.add("held");
        spare.onpointermove(e);
      };
      spare.onpointermove = e=>{
        if (drag?.id!==e.pointerId) return;
        const rect=shop.getBoundingClientRect();
        drag.ghost.style.left=e.clientX-rect.left+"px";
        drag.ghost.style.top=e.clientY-rect.top+"px";
      };
      spare.onpointerup = spare.onlostpointercapture = spare.onpointercancel = e=>{
        if (drag?.id!==e.pointerId) return;
        const {targets,ghost}=drag;
        drag=null;
        ghost.remove();
        spare.classList.remove("held");
        targets.forEach(s=>s.classList.remove("ready"));
        if (e.type!=="pointerup") return;
        const choices=targets.map(slot=>{
          const b=slot.getBoundingClientRect();
          return {slot,d:Math.hypot(Math.max(0,Math.abs(e.clientX-b.left-b.width/2)-b.width*.35),
            Math.max(0,Math.abs(e.clientY-b.top-b.height/2)-b.height*.35))};
        }).sort((a,b)=>a.d-b.d);
        if(choices[0].d>26) { Audio.wrong(); return; }
        choices[0].slot.className="repair-slot fitted";
        spare.disabled=true;
        Audio.railClack();
        if (--count===0) {
          Audio.correct();
          later(()=>{
            shop.classList.remove("repairing");
            scene.remove();
            tray.remove();
            done();
          },800);
        }
      };
    }
  }
  if (patch) slots.forEach(s=>s.click());
  else {
    announce(sea ? "Сними детали" : second ? "Сними сломанные части" : "Сними колёса",
      sea ? "Нажми на сломанные части корабля." : second ?
      "Сними колёса, кузов и кабину. Нажимай на трещинки!" : "Нажми на сломанные колёса, чтобы снять их.");
    tray.textContent="🔧";
  }
}
