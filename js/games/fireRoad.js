import { repeat, svg } from "./cityPlay.js";
import { Audio } from "../audio.js";
import { later } from "./forest.js";

// Junction numbers run left to right, first the upper row, then the lower.
const routes=[[4,3,0],[4,5,2,1],[4,3,0,1],[3,4,1,2,5],[5,4,1,0,3]];
const junction=i=>[165+195*(i%3),i<3?144:336];
const ring="M85 26H635Q694 26 694 85V395Q694 454 635 454H85Q26 454 26 395V85Q26 26 85 26Z";

function traffic(i){
  const color=["#ffd140","#4cbeff","#f88cc2","#ff9748","#7ce3af","#b397ff","#eef3ff","#ffcb32"][i];
  return `<g class="fr-car" stroke="#172c48" stroke-width="2"
      style="offset-path:path('${ring}');animation-delay:-${i*2.5}s">
    <rect x="-24" y="-13" width="48" height="26" rx="8" fill="${color}"/>
    <path d="M-12-10H11L15-7V7L11 10H-12Z" fill="#365375"/>
    <rect x="-8" y="-9" width="14" height="18" rx="3" fill="${color}" stroke="none"/>
    ${i%3===0?'<rect x="-21" y="-10" width="24" height="20" rx="3" fill="#fff3d4"/>':""}
    <path d="M21-8v3m0 10v3" stroke="#fff9cc" stroke-width="4"/>
    <path class="fr-brake" d="M-22-8v4m0 8v4" stroke="#951f35" stroke-width="4"/>
  </g>`;
}

function block(x,y,i,night){
  const roof=["#ed825c","#38a7b3","#f3ac4b","#9680db"][i%4];
  return `<g transform="translate(${x} ${y})">
    <rect x="-42" y="-34" width="84" height="68" rx="10" fill="#15395444"/>
    <rect x="-42" y="-40" width="78" height="67" rx="6" fill="${roof}" stroke="#fff0d6" stroke-width="5"/>
    <path d="M-40-38L-20-8H14L34-38M-40 25L-20-8H14L34 25" stroke="#54273855" stroke-width="4" fill="none"/>
    <path d="M-30-25h10M7 11h10" stroke="${night?"#ffe17b":"#d6faff"}" stroke-width="9"/>
    ${repeat(2,j=>`<g transform="translate(${j?36:-33} ${j?-32:31})">
      <circle cy="4" r="19" fill="#113f5266"/><circle r="17" fill="#188361"/><circle cx="-4" cy="-5" r="11" fill="${night?"#52a78f":"#8cda62"}"/></g>`)}
  </g>`;
}

function map(call,points,medical){
  const night=call===4;
  const streets="M165 26V454M360 26V454M555 26V454M26 144H694M26 336H694";
  const [x,y]=points.at(-1);
  return `<rect width="720" height="480" fill="${night?"#194965":"#92ce71"}"/>
    <g fill="none" stroke="#ede2c9">
      <path d="${streets}" stroke-width="96"/><path d="${ring}" stroke-width="58"/>
      <g stroke="${night?"#273453":"#52647a"}"><path d="${streets}" stroke-width="80"/><path d="${ring}" stroke-width="48"/></g>
      <path d="${streets}" stroke-width="4" stroke-dasharray="14 14"/>
    </g>
    ${repeat(6,i=>{
      const [cx,cy]=junction(i);
      return `<g transform="translate(${cx} ${cy})"><rect x="-40" y="-40" width="80" height="80" fill="${night?"#273453":"#52647a"}"/>
        <path d="M-49-32v64M49-32v64" stroke="#fff" opacity=".8" stroke-linecap="butt" stroke-dasharray="6 6" stroke-width="11"/></g>`;
    })}
    ${[78,240,402].map((cy,j)=>[86,262,458,634].map((cx,i)=>
      `<g transform="translate(${cx} ${cy}) scale(${j===1 ? .83 : .51})">${block(0,0,i+j+call,night)}</g>`).join("")).join("")}
    <polyline points="${points.join(" ")}" fill="none" stroke="#fff193" stroke-linecap="round" stroke-width="9" stroke-dasharray="2 19"/>
    <g transform="translate(${x} ${y})"><circle r="39" fill="#fff1d2" stroke="#ff633d" stroke-width="6"/>
      ${medical?'<path d="M0 25C-67-18-18-40 0-17C18-40 67-18 0 25" fill="#e7425e"/>':`
      <path d="M0-32Q7-14-6-4L-18-15C-46 34 31 44 24 2L15-15L10-6Z" fill="#ff5825"/>
      <path d="M-3 1Q-23 23 0 25Q18 22 9 5L4 13Z" fill="#ffdf53"/>`}</g>
    ${repeat(8,traffic)}
    <g class="cp-driving" stroke="#162d44" stroke-width="3">
      <g class="fr-lights" stroke="none">
        <path d="M-20-27L-40-73H-5L-9-27M20-27L40-73H5L9-27" fill="#fff7a4" opacity=".58"/>
        <circle class="fr-red" cx="-13" cy="-12" r="36" fill="#ff324d"/>
        <circle class="fr-blue" cx="13" cy="-12" r="36" fill="#32bbff"/>
      </g>
      <rect x="-23" y="-34" width="46" height="68" rx="7" fill="${medical?"#faffff":"#f54231"}"/>
      <rect x="-18" y="-27" width="36" height="12" rx="3" fill="#9decff"/>
      <path d="M-16-31h6m20 0h6" stroke="#fffcb5" stroke-width="5"/>
      ${medical?'<path d="M-10 15H10M0 5V25" stroke="#1c80ca" stroke-width="9"/>':`
      <rect x="-11" y="0" width="22" height="30" fill="#fff1dc"/>
      <path d="M-10 8h20M-10 16h20M-10 24h20"/>`}
      <path d="M-20-7h40" stroke="white" stroke-width="9"/>
      <path class="fr-red" d="M-17-7h11" stroke="#a51a37" stroke-width="8"/>
      <path class="fr-blue" d="M6-7h11" stroke="#1857a1" stroke-width="8"/>
    </g>`;
}

export function drive(call,title,{scene,stage,tools,button,say,wrong},arrive,medical=false){
  const route=routes[call].map(junction);
  const start=[route[0][0],405];
  scene(map(call,[start,...route],medical),call===4);
  const city=stage.querySelector("svg");
  const truck=city.querySelector(".cp-driving");
  const pose=([x,y],a)=>`translate(${x}px,${y}px) rotate(${a}deg)`;
  truck.style.transform=pose(start,0);
  let index=0, angle=0;
  const dirs=["↑","→","↓","←"];
  const arrow=dir=>svg(`<path transform="rotate(${dir*90} 50 50)" d="M50 81V19M21 48L50 19L79 48" fill="none" stroke="#143955" stroke-width="14"/>`,"0 0 100 100");
  function turn(){
    const [x,y]=route[index], [tx,ty]=route[index+1];
    const needed=tx>x?1:tx<x?3:ty>y?2:0;
    const facing=(angle/90+4)%4;
    const sign=button("Поворот "+dirs[needed],arrow(needed),null,x,y,86);
    sign.className="cp-arrow";
    sign.disabled=true;
    say(`${call+1}/5 · ${title}`,index?"":title,".cp-right");
    tools.replaceChildren();
    for(const dir of [3,0,1,2]){
      if(dir===(facing+2)%4)continue;
      const key=button(dirs[dir],arrow(dir),()=>{
        if(dir!==needed)return wrong(key);
        tools.inert=true;
        sign.remove();
        const dx=Math.sign(tx-x),dy=Math.sign(ty-y);
        const nextAngle=angle+((dir-facing+4)%4===1?90:-90);
        const last=index===route.length-2;
        const end=last?[tx,ty]:[tx-dx*78,ty-dy*78];
        const from=truck.style.transform;
        const to=pose(end,nextAngle);
        // Join the two straight sections with a quarter circle.
        const radius=36;
        const curve=Array.from({length:9},(_,i)=>{
          const a=i*Math.PI/16;
          const approach=radius*(1-Math.sin(a)),exit=radius*(1-Math.cos(a));
          const cx=x-Math.sin(angle*Math.PI/180)*approach+dx*exit;
          const cy=y+Math.cos(angle*Math.PI/180)*approach+dy*exit;
          return {transform:pose([cx,cy],angle+(nextAngle-angle)*i/8),offset:.27+i*.036};
        });
        truck.animate([{transform:from},...curve,{transform:to}],{duration:1100,easing:"ease-in-out"});
        truck.style.transform=to;
        angle=nextAngle;
        later(()=>{
          tools.inert=false;
          if(last)arrive();
          else {index++;turn();}
        },1120);
      });
      key.dataset.dir=dir;
      if(dir===needed)key.className="cp-right";
    }
  }
  say("Включи сирену","Включи сирену и выбери дорогу по стрелке!");
  button("Сирена","🚨",()=>{
    city.classList.add("fr-active");
    Audio.startSiren();
    turn();
  }).className="cp-ring";
}
