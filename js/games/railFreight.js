import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { later, highlight } from "./forest.js";
import { shuffle } from "./forestObjects.js";
import { svg, repeat, tree } from "./cityPlay.js";
import { engine, goods, carColors } from "./cityRailArt.js";

const names = ["Яблоко","Цветок","Подарок","Фонарь","Булочка","Мишка","Камень","Брёвна","Доски"];
const item = i => svg(`<g stroke="#163753" stroke-width="4">${goods[i]}</g>`,"-43 -43 86 86");

export function freightPanel(area, mode, title, content) {
  const panel = document.createElement("section");
  panel.className = "rail-freight " + mode;
  panel.innerHTML = `<header>${title} <b></b></header>${content}`;
  area.append(panel);
  return panel;
}

// Every target can take one piece. Identical goods are interchangeable.
function match(panel, voice, done) {
  const pieces = [...panel.querySelectorAll("[data-piece-id]")];
  const slots = [...panel.querySelectorAll("[data-slot]")];
  const counter = panel.querySelector("header b");
  let selected, drag, count = 0;
  const update = () => counter.textContent = count + " / " + pieces.length;
  const fits = (piece, slot) => !slot.disabled && piece.dataset.pieceId === slot.dataset.slot;
  const hint = () => {
    const piece = selected || pieces.find(p => !p.disabled);
    if (!piece) return;
    highlight(piece);
    highlight(slots.find(s => fits(piece,s)));
  };
  function place(slot) {
    if (!selected || !fits(selected,slot)) {
      Audio.wrong();
      hint();
      return;
    }
    slot.innerHTML = selected.innerHTML;
    slot.disabled = selected.disabled = true;
    selected.classList.remove("chosen");
    selected = null;
    count++;
    update();
    Audio.railClack();
    if (count === pieces.length) {
      panel.inert = true;
      panel.classList.add("solved");
      Audio.correct();
      later(() => { panel.remove(); done(); }, 950);
    }
  }
  function select(piece) {
    selected?.classList.remove("chosen");
    selected = piece;
    piece.classList.add("chosen");
    Audio.click();
  }
  for (const slot of slots) slot.onclick = () => { if (!drag) place(slot); };
  for (const piece of pieces) {
    piece.onclick = e => { if (!e.detail && !drag && selected !== piece) select(piece); };
    piece.onpointerdown = e => {
      if (drag || e.button !== 0) return;
      e.preventDefault();
      select(piece);
      piece.setPointerCapture(e.pointerId);
      const ghost = document.createElement("div");
      ghost.className = "freight-ghost";
      ghost.innerHTML = piece.innerHTML;
      ghost.style.width = piece.offsetWidth + "px";
      const rect = panel.getBoundingClientRect();
      drag = { id:e.pointerId, ghost, rect, x:e.clientX, y:e.clientY };
    };
    piece.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      const {ghost, rect} = drag;
      if (!ghost.isConnected && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5) return;
      if (!ghost.isConnected) panel.append(ghost);
      ghost.style.left = e.clientX-rect.left+"px";
      ghost.style.top = e.clientY-rect.top+"px";
    };
    piece.onpointerup = e => {
      if (drag?.id !== e.pointerId) return;
      drag.ghost.remove();
      const moved = Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5;
      drag = null;
      if (!moved) return hint();
      const slot = slots.find(s => {
        if (!fits(piece,s)) return false;
        const r = s.getBoundingClientRect();
        return e.clientX>=r.left-10 && e.clientX<=r.right+10 && e.clientY>=r.top-10 && e.clientY<=r.bottom+10;
      });
      if (slot) place(slot);
      else { Audio.wrong(); hint(); }
    };
    piece.onlostpointercapture = e => {
      if (drag?.id === e.pointerId) { drag.ghost.remove(); drag = null; }
    };
  }
  update();
  Speech.say(voice);
  return () => { Speech.say(voice); hint(); };
}

const cargoButton = (i,slot) => `<button data-${slot?"slot":"piece-id"}="${i}" aria-label="${names[i]}">${item(i)}</button>`;
const wagon = ids => `<div class="freight-car" style="--paint:${carColors[ids[0]%3]}">
  ${ids.map(i=>cargoButton(i,true)).join("")}<i></i></div>`;

export function loadWagon(area,level,index,done) {
  const id = level*3+index;
  const panel = freightPanel(area,"freight-load","Наполни вагон",`
    <div class="freight-platform">${wagon([id,id,id])}</div>
    <footer>${repeat(3,()=>cargoButton(id,false))}</footer>`);
  return match(panel,"Перетащи все три предмета в вагон!",done);
}

export function sortWagons(area,done) {
  const ids = [3,3,4,4,5,5];
  const panel = freightPanel(area,"freight-sort","Разложи грузы",`
    <div class="freight-platform">${ids.map(i=>wagon([i])).join("")}</div>
    <footer>${shuffle(ids).map(i=>cargoButton(i,false)).join("")}</footer>`);
  return match(panel,"Разложи грузы по вагонам. Смотри на картинки!",done);
}

function postcard(level) {
  const night = level===1;
  const subject = [
    engine,
    `<g stroke="#14294c" stroke-width="5">
      <rect x="34" y="76" width="211" height="130" rx="8" fill="#efab58"/>
      <path d="M12 86L140 12L267 86Z" fill="#ef5560"/>
      <circle cx="140" cy="58" r="22" fill="#fff3bc"/>
      <path d="M140 45V58L152 65" fill="none"/>
      <rect x="107" y="112" width="66" height="94" fill="#467fab"/>
      ${repeat(2,i=>`<g transform="translate(${54+i*138} 110)">
        <rect width="34" height="56" fill="#fff2a1"/><path d="M17 0V56M0 26H34"/></g>`)}
      <g transform="translate(139 163) scale(1.3)">${goods[5]}</g></g>`,
    `<g stroke="#46313b" stroke-width="5">
      <g transform="translate(137 88) scale(2.45)">${goods[7]}</g>
      <rect x="14" y="117" width="244" height="61" rx="9" fill="#e76838"/>
      <path d="M24 128H248" stroke="#ffbb65" stroke-width="9"/>
      <path d="M42 145V164M230 145V164" stroke-width="12"/>
      ${repeat(2,i=>`<g transform="translate(${69+i*133} 184)">
        <circle r="25" fill="#465675"/><circle r="12" fill="#ffca40"/></g>`)}
      <g transform="translate(136 149) scale(.8)">${goods[8]}</g></g>`
  ][level];
  return `<rect width="300" height="300" fill="${["#7bdef9","#233465","#ffcb87"][level]}"/>
    <circle cx="248" cy="50" r="36" fill="${night?"#fff7c0":"#ffe353"}"/>
    ${night?repeat(14,i=>`<circle cx="${(i*83)%210}" cy="${8+(i*43)%78}" r="2" fill="white"/>`):
      '<path d="M75 48q-7-21 22-20q28-49 57 1q26-3 31 19Z" fill="white"/>'}
    <path d="M0 148L92 62L153 142L203 81L300 155V300H0" fill="${night?"#536098":"#6799aa"}"/>
    <path d="M0 140Q90 97 300 154V300H0" fill="${night?"#287268":"#79bf5a"}"/>
    ${tree(36,155,.49)}${tree(282,170,.28)}
    <path d="M0 270H300" stroke="#80573f" stroke-width="24" stroke-dasharray="18 8"/>
    <path d="M0 265H300" stroke="#37465b" stroke-width="11"/>
    <g transform="translate(15 56)">${subject}</g>
    ${level===0?`<g transform="translate(147 49) scale(.8)" stroke="#213653" stroke-width="4">${goods[2]}</g>`:""}`;
}

export function railPuzzle(area,level,done) {
  const art = postcard(level);
  const ids = Array.from({length:9},(_,i)=>i);
  const grid = target => `<div class="freight-grid">${(target?ids:shuffle(ids)).map(i=>
    `<button data-${target?"slot":"piece-id"}="${i}" aria-label="Деталь ${i+1}">
      ${svg(art,`${i%3*100} ${Math.floor(i/3)*100} 100 100`)}</button>`).join("")}</div>`;
  const panel = freightPanel(area,"freight-puzzle","Собери картинку",`<div>${grid(true)}${grid(false)}</div>`);
  return match(panel,"Собери картинку! Перетащи кусочки на свои места.",done);
}
