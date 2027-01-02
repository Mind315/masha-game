import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { later, highlight } from "./forest.js";

export const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
export const svg = (art,box="0 0 720 480")=>`<svg viewBox="${box}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
export const tree = (x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <ellipse rx="87" ry="15" fill="#296c6544"/><path d="M0 0V-158" stroke="#925239" stroke-width="31"/>
  <path d="M0-57L-50-119M0-90L47-144" stroke="#925239" stroke-width="17"/>
  <g fill="#218663"><circle cy="-204" r="77"/><circle cx="-56" cy="-155" r="63"/><circle cx="57" cy="-155" r="64"/></g>
  <g fill="#63bd57"><circle cy="-220" r="69"/><circle cx="-63" cy="-171" r="55"/><circle cx="51" cy="-178" r="56"/></g>
  <path d="M-43-237Q-32-266 1-266" stroke="#9be26d" stroke-width="18" fill="none"/></g>`;

export function backdrop(night=false) {
  return `<circle cx="626" cy="65" r="40" fill="${night?"#fff6cc":"#ffdc62"}"/>
    ${night ? repeat(28,i=>`<circle cx="${(83*i)%720}" cy="${(61*i)%220}" r="2" fill="white"/>`) :
      '<path d="M18 97Q17 69 57 71C78 10 151 20 154 67Q198 60 207 97Z" fill="#fffd"/>'}
    <g opacity=".55">${repeat(10,i=>`<g transform="translate(${i*78-26} ${170+(i*53)%114})">
    <rect width="73" height="210" rx="6" fill="${night?"#243366":"#699ec4"}"/>
    ${repeat(4,r=>`<path d="M12 ${22+r*34}h50" stroke="${night?"#ffe998":"#d4f4ff"}" stroke-width="17" stroke-dasharray="12 7"/>`)}</g>`)}</g>
    <path d="M0 335Q130 300 310 336T720 330V480H0" fill="${night?"#206866":"#72bc5a"}"/>
    <path d="M0 403H720V480H0" fill="#627b91"/>
    <path d="M0 413H720" stroke="#c3d5d9" stroke-width="14"/>
    <path d="M0 463H720" stroke="#fff1bc" stroke-width="6" stroke-dasharray="45 28"/>`;
}

// Keep the first tap after a drag responsive on touch screens.
export function tapButton(e) {
  const b=e.target.closest("button:enabled");
  if(!b || !b.onclick || e.touches.length || !e.cancelable) return;
  const finger=e.changedTouches[0];
  if(!b.contains(document.elementFromPoint(finger.clientX,finger.clientY)))return;
  e.preventDefault();
  b.click();
}

export function play(area,game) {
  const layout=area.parentElement;
  layout.classList.add("city-play");
  area.innerHTML='<header class="cp-title" aria-live="polite"></header><div class="cp-view"><div class="cp-stage"></div></div><div class="cp-tools"></div>';
  const stage=area.querySelector(".cp-stage"), tools=area.lastElementChild;
  area.addEventListener("touchend",tapButton,{passive:false});
  const progress=document.createElement("div");
  progress.className="cp-progress";
  area.querySelector(".cp-view").prepend(progress);
  function step(index,icons) {
    progress.innerHTML=icons.map((icon,i)=>
      `<span class="${i===index?"active":i<index?"done":""}">${i<index?"✓":icon}</span>`).join("");
  }
  let speech, focus;
  function say(title,voice,selector) {
    area.firstElementChild.textContent=title;
    speech=voice;
    focus=selector;
    if (voice) Speech.say(voice);
  }
  game.help=()=>{
    if(speech) Speech.say(speech);
    const el=area.querySelector(focus || "button:not(:disabled)");
    if(el) highlight(el);
  };
  game.destroy=()=>{
    area.removeEventListener("touchend",tapButton);
    area.onpointerdown=area.onpointermove=area.onpointerup=area.onpointercancel=area.onlostpointercapture=null;
    layout.classList.remove("city-play","cp-night");
    area.replaceChildren();
    game.help=null;
  };
  function scene(art,night=false) {
    layout.classList.toggle("cp-night",night);
    stage.innerHTML=svg(backdrop(night)+art);
    tools.replaceChildren();
  }
  function button(label,html,action,x,y,size=86) {
    const b=document.createElement("button");
    b.setAttribute("aria-label",label);
    b.innerHTML=html;
    b.onclick=action;
    if(x===undefined) tools.append(b);
    else {
      b.style.cssText=`left:${x/7.2}%;top:${y/4.8}%;--size:${size/7.2}%`;
      stage.append(b);
    }
    return b;
  }
  function drag(source,target,success) {
    // Identical parts can go into any matching vacant slot.
    const options=Array.isArray(target)?target:[target];
    let ghost,slots=[];
    function clear(){
      ghost?.remove();ghost=null;
      source.classList.remove("taken");
      slots.forEach(slot=>slot.classList.remove("cp-target"));
    }
    source.onpointerdown=e=>{
      if(ghost || e.button!==0 || area.querySelector(".cp-ghost")) return;
      e.preventDefault();
      source.setPointerCapture(e.pointerId);
      ghost=document.createElement("div");
      ghost.className="cp-ghost";
      ghost.innerHTML=source.innerHTML;
      area.append(ghost);
      source.classList.add("taken");
      slots=options.filter(slot=>!slot.hasAttribute("data-filled"));
      slots.forEach(slot=>slot.classList.add("cp-target"));
      source.onpointermove(e);
    };
    source.onpointermove=e=>{
      if(!ghost || !source.hasPointerCapture(e.pointerId))return;
      const r=area.getBoundingClientRect();
      ghost.style.left=e.clientX-r.left+"px";
      ghost.style.top=e.clientY-r.top+"px";
    };
    source.onpointerup=e=>{
      if(!ghost || !source.hasPointerCapture(e.pointerId))return;
      let match,nearest=Infinity;
      for(const slot of slots){
        const r=slot.getBoundingClientRect();
        const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
        const distance=Math.hypot(dx,dy);
        if(Math.abs(dx)<=r.width/2+24 && Math.abs(dy)<=r.height/2+24 && distance<nearest){
          match=slot;
          nearest=distance;
        }
      }
      clear();
      if(!match){
        slots.forEach(slot=>highlight(slot));
        return;
      }
      source.disabled=true;
      Audio.click();
      success(e,match);
    };
    source.onlostpointercapture=source.onpointercancel=clear;
  }
  function wrong(b){
    Audio.wrong();b.classList.add("shake");later(()=>b.classList.remove("shake"),420);
  }
  return {stage,tools,scene,say,button,drag,wrong,step};
}

export const wheel=(x,y,r=26)=>`<g transform="translate(${x} ${y})" stroke="#17334b" stroke-width="4">
  <circle r="${r}" fill="#28405a"/><circle r="${r*.64}" fill="#b9d1da"/>
  <circle r="${r*.28}" fill="#fcb52a"/></g>`;

// The same drawings are used in the tray, on the truck and in the workshop.
export const fireParts=[
  ["Лестница","5 14 173 32",`<path d="M10 19H173V41H10Z" fill="#def3fc"/>
    ${repeat(8,i=>`<path d="M${21+i*20} 21v18"/>`)}`],
  ["Шланг","111 58 58 58",`<circle cx="140" cy="87" r="24" fill="#f8c64b"/>
    <circle cx="140" cy="87" r="15" fill="#ff962c"/><circle cx="140" cy="87" r="6" fill="#dbeffe"/>`],
  ["Огнетушитель","15 58 32 53",`<path d="M30 73V64H38M30 65Q18 64 19 82" fill="none"/>
    <rect x="22" y="71" width="17" height="35" rx="6" fill="#ff4738"/><path d="M26 87H35" stroke="white" stroke-width="7"/>`],
  ["Топор","42 59 32 48",`<path d="M57 69L51 100" stroke-width="9"/><path d="M57 69L51 100" stroke="#ffa32e"/>
    <path d="M47 64L69 65L70 81L47 73Z" fill="#e24f42"/>`],
  ["Аптечка","72 62 39 40",`<rect x="85" y="66" width="13" height="11" rx="3" fill="none"/>
    <rect x="76" y="72" width="31" height="25" rx="5" fill="#fff"/><path d="M85 84H98M91.5 78V90" stroke="#f43440" stroke-width="6"/>`],
  ["Мигалка","194 7 39 30",'<rect class="cp-beacon" x="199" y="12" width="29" height="20" rx="7" fill="#2caffc"/>'],
  ["Стекло","179 40 83 43",'<path d="M184 45H234L257 78H184Z" fill="#99e0f7"/><path d="M194 64L204 53M204 69L218 53" stroke="#fff"/>'],
  ["Колесо","27 98 60 60",wheel(57,128)],
  ["Колесо","190 98 60 60",wheel(220,128)],
].map(([label,box,art])=>({label,box,art:`<g stroke="#223b55" stroke-width="4">${art}</g>`}));

export const fireTruck=`<g stroke="#223b55" stroke-width="4">
  <path d="M8 51H172V32H241L273 79V130H8Z" fill="#ed4236"/>
  <rect x="15" y="58" width="96" height="55" rx="4" fill="#d8e6e9"/>
  <path d="M181 98H268" stroke="white" stroke-width="10"/>
  <rect x="248" y="109" width="28" height="15" rx="5" fill="#fff49c"/>
  ${fireParts.map(({art},i)=>`<g class="truck-part-${i}">${art}</g>`).join("")}</g>`;
