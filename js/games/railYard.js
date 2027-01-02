import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { later, highlight } from "./forest.js";
import { svg, repeat } from "./cityPlay.js";
import { carColors } from "./cityRailArt.js";
import { freightPanel, sortWagons } from "./railFreight.js";

const route = "M60 60H598Q640 60 640 102V148Q640 190 598 190H102Q60 190 60 232V278Q60 320 102 320H598Q640 320 640 362V408Q640 450 598 450H60";
const branches = "M150 60V125H305M515 190V125H432M185 190V255H315M535 320V255H410M165 320V385H280M500 450V385H420";
const tractor = `<g stroke="#142c4f" stroke-width="4">
  ${[-1,1].map(side=>`<rect x="-32" y="${side*23-9}" width="33" height="18" rx="6" fill="#384660"/>
    <rect x="14" y="${side*18-6}" width="19" height="12" rx="4" fill="#384660"/>`).join("")}
  <rect x="-11" y="-16" width="46" height="32" rx="8" fill="#438ffa"/>
  <rect x="-28" y="-23" width="37" height="46" rx="8" fill="#94f0ff"/>
  <rect x="-29" y="-22" width="25" height="44" rx="6" fill="#358aff"/>
  <path d="M-22-15V13M16-8H25" stroke="#abdfff"/>
  <path d="M34-10L82-32V32L34 10" fill="#ffef8044" stroke="none"/>
  <path d="M34-10v2m0 16v2" stroke="#fff499" stroke-width="8"/></g>`;
const car = i => `<g stroke="#112c49" stroke-width="4">
  <path d="M22 0H43" stroke-width="8"/>
  <rect x="-18" y="-24" width="36" height="48" rx="5" fill="#273447"/>
  <rect x="-25" y="-19" width="50" height="38" rx="6" fill="${carColors[Math.floor(i/2)]}"/>
  <path d="M-16-11H16V11H-16Z" fill="#0002" stroke="#ffffff70"/></g>`;

const map = svg(`<rect width="700" height="510" rx="34" fill="#16505a"/>
  ${repeat(70,i=>`<circle cx="${(i*137)%700}" cy="${(i*47)%510}" r="16" fill="#176365"/>`)}
  <path d="${route} ${branches}" stroke="#0f3951" stroke-width="83" fill="none"/>
  <path d="${route} ${branches}" stroke="#667393" stroke-width="66" fill="none"/>
  <path d="${route} ${branches}" stroke="#d7ddfe" stroke-width="4" stroke-dasharray="14 16" fill="none"/>
  ${[125,255,385].map((y,i)=>[80,365,605].map((x,j)=>`<g transform="translate(${x} ${y})">
    <circle r="26" fill="#103b4e"/><circle cy="-4" r="22" fill="#258776"/>
    <circle cx="-6" cy="-10" r="11" fill="#5abe89"/>
    <circle cx="${j===2?-24:24}" cy="${i%2?12:-12}" r="5" fill="#ffde7d"/></g>`).join("")).join("")}
  <path class="yard-route" d="${route}" fill="none" stroke="#ffdf73" stroke-width="8"/>
  ${repeat(7,i=>`<g class="yard-unit">${i?car(i-1):tractor}</g>`)}`,"0 0 700 510");

export function nightYard(area,done) {
  const panel = freightPanel(area,"freight-yard","Собери вагоны",`<div class="yard-map">${map}</div>`);
  const board = panel.lastChild;
  const path = board.querySelector(".yard-route");
  const units = [...board.querySelectorAll(".yard-unit")];
  const stops = [190,460,790,1140,1540,2000,path.getTotalLength()];
  const gap = 64;
  let index = 0, distance = 0, moving = false;
  let voice = "Помоги трактору собрать шесть вагонов! Нажимай на вагончики по порядку.";
  let help = () => { Speech.say(voice); highlight(buttons[index]); };

  const buttons = stops.map((d,i) => {
    const b = document.createElement("button");
    const point = path.getPointAtLength(d);
    b.style.left = point.x/7+"%";
    b.style.top = point.y/5.1+"%";
    b.style.setProperty("--paint",carColors[Math.floor(i/2)] || "#ffdc75");
    b.setAttribute("aria-label",i===6?"Станция":"Вагон "+(i+1));
    b.textContent = i===6?"🏠":i+1;
    b.onclick = () => {
      if (moving) return;
      if (i !== index) { Audio.click(); highlight(buttons[index]); return; }
      drive();
    };
    board.append(b);
    return b;
  });

  function pose(d) {
    const p = path.getPointAtLength(d);
    const a = path.getPointAtLength(d-2), b = path.getPointAtLength(d+2);
    return `translate(${p.x}px,${p.y}px) rotate(${Math.atan2(b.y-a.y,b.x-a.x)}rad)`;
  }
  function ready() {
    panel.querySelector("header b").textContent = index+" / 6";
    buttons[index].classList.add("next");
    path.setAttribute("stroke-dasharray",`0 ${distance} ${stops[index]-distance} 4000`);
    units.forEach((unit,i) => {
      unit.style.display = i<=index?"":"none";
      unit.style.transform = pose(distance-i*gap);
    });
    moving = false;
  }
  function drive() {
    moving = true;
    Audio.railClack();
    const station = index===6;
    const target = stops[index]+(station?0:(index+1)*gap);
    const duration = Math.round((target-distance)*4);
    const pickup = buttons[index];
    pickup.classList.remove("next");
    pickup.animate([
      {opacity:1, scale:1}, {opacity:1, scale:.92, offset:.65},
      {opacity:0, scale:.58}
    ], {duration});
    // Sample the same track at a fixed distance behind the tractor for each wagon.
    const steps = Math.ceil((target-distance)/6);
    units.slice(0,index+1).forEach((unit,i) => {
      const frames = Array.from({length:steps+1},(_,k)=>({
        transform:pose(distance+(target-distance)*k/steps-i*gap)
      }));
      unit.animate(frames,{duration,easing:"ease-in-out"});
      unit.style.transform = frames[steps].transform;
    });
    later(() => {
      pickup.hidden = true;
      Audio.correct();
      if (station) {
        panel.remove();
        help = sortWagons(area,done);
        return;
      }
      distance = target;
      index++;
      ready();
      if (index===6) {
        panel.querySelector("header").firstChild.textContent = "На станцию! ";
        voice = "Все вагоны на месте! Нажми на станцию.";
        Speech.say(voice);
      }
    },duration);
  }
  ready();
  Speech.say(voice);
  return () => help();
}
