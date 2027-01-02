import { Audio } from "../audio.js";
import { later } from "./forest.js";

export const shipments = [
  ["🍍 Ананасы","🍌 Бананы","🥥 Кокосы","🍊 Апельсины","🍋 Лимоны"],
  ["🐚 Ракушки","💎 Алмазы","🦀 Крабы","🐠 Рыбки","⭐ Звёзды"],
  ["📷 Фотоаппараты","⛺ Палатки","🎸 Гитары","🎒 Рюкзаки","🔭 Телескопы"],
];

const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
export function archipelago(width,height) {
  const tall=height>width;
  const cols=tall?3:4, rows=tall?4:3;
  const dx=width*.73/(cols-1), dy=height*.68/(rows-1);
  const unit=Math.min(dx,dy*1.16);
  const pos=(x,y)=>[width*.135+dx*x,height*.19+dy*y];
  const points=Array.from({length:12},(_,i)=>tall?pos(i>>2,i%4):pos(i%4,i>>2));
  const islands=repeat(rows-1,y=>repeat(cols-1,x=>{
    const [u,v]=pos(x+.5,y+.5);
    const index=y*(cols-1)+x;
    const roof=["#fb6b49","#2978bb","#bd57a5","#ef8530","#6274bc","#df4955"][index];
    const landmark=[
      '<path d="M-1 16V-21H43V16Z" fill="#fff5c3"/><path d="M-8-17L20-40L52-17Z" fill="'+roof+'"/><path d="M22 16V-7" stroke="#975538" stroke-width="12"/>',
      '<path d="M-1 18L14-42H34L49 18Z" fill="#fff7cd"/><path d="M-4-40L24-62L52-40Z" fill="'+roof+'"/><path d="M24-21l-25-25m0 50 50-50m0 50-25-25" stroke="#825b38" stroke-width="7"/>',
      '<path d="M-3 15V-28H46V15Z" fill="#fff9e0"/><path d="M-9-24L1-41H43L52-24Z" fill="'+roof+'"/><path d="M21-15V9M9-3H33" stroke="#e44751" stroke-width="8"/>',
    ][index%3];
    return `<g transform="translate(${u} ${v}) scale(${unit/215})">
      <ellipse rx="87" ry="55" fill="#6ef0d2" opacity=".6"/>
      <ellipse rx="72" ry="45" fill="#ffdf91" stroke="#fff9cd" stroke-width="5"/>
      <ellipse cy="-6" rx="60" ry="32" fill="#95ce54"/>
      <path d="M37 20L65 47" stroke="#815438" stroke-width="18" stroke-dasharray="6 1"/>
      <path d="M-25 5Q-11-36-30-58" fill="none" stroke="#a95725" stroke-width="11"/>
      <path d="M-30-58q-37-22-47 15l37-9q-21 7-15 32l26-32q8 33 33 27l-25-30q20 13 40-3Q-7-80-30-58" fill="#118364"/>
      <path d="M-65-57Q-47-87-29-61Q-5-92 14-64L-26-58Z" fill="#51be49"/>
      ${landmark}
    </g>`;
  }));
  const svg=`<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
    <defs><linearGradient id="lagoon" x2=".4" y2="1"><stop stop-color="#1289bf"/><stop offset="1" stop-color="#20c9c4"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#lagoon)"/>
    ${repeat(80,i=>`<path transform="translate(${width*(i*37%83)/83} ${height*(i*51%89)/89})" d="M0 0q6 5 12 0t12 0" fill="none" stroke="#aafffa" opacity=".43" stroke-width="2"/>`)}
    ${islands}
    <g transform="translate(${points[0]}) scale(${unit/208})">
      <ellipse cy="9" rx="66" ry="25" fill="#fdde91" stroke="#baf7eb" stroke-width="5"/>
      <path d="M-27 4L-18-62H18L27 4Z" fill="#fff4e6"/>
      <path d="M-20-42H20L22-24H-22Z" fill="#f35a41"/>
      <rect x="-19" y="-75" width="38" height="22" rx="3" fill="#ffe063" stroke="#134665" stroke-width="5"/>
      <path d="M-27-77L0-95L27-77Z" fill="#f65443"/>
    </g>
  </svg>`;
  return {svg,points,unit};
}

export function ship(angle,color,cargo="",night=false,friend="") {
  const c=Math.cos(angle),s=Math.sin(angle);
  const pt=(x,y,z=0)=>[x*c-y*s,(x*s+y*c)*.56-z];
  const hull=[[-49,-24],[27,-24],[59,0],[27,24],[-49,24]];
  const deck=z=>hull.map(([x,y])=>pt(x,y,z)).join(" ");
  const [x,y]=pt(-22,0,18), [a,b]=pt(21,0,22);
  return `<svg viewBox="-76 -93 152 152" aria-hidden="true" stroke="#153659" stroke-width="2" stroke-linejoin="round">
    <ellipse rx="62" ry="30" cy="3" fill="#fff" opacity=".62" stroke="none"/>
    ${night?`<polygon points="${[pt(45,0),pt(109,-38),pt(109,38)].join(" ")}" fill="#ffed89" opacity=".55" stroke="none"/>`:""}
    ${repeat(7,i=>`<polygon points="${deck(i*3)}" fill="${i===6?"#ffd791":i===1?"white":color}" stroke="${i===6||!i?"#17364e":i===1?"white":color}"/>`)}
    <g transform="translate(${x} ${y})">
      <rect x="-17" y="-23" width="34" height="27" rx="4" fill="white"/>
      <rect x="-13" y="-41" width="11" height="19" fill="#fc6649"/>
      <path d="M-21-24H21" stroke="#153659" stroke-width="6"/>
      <path d="M-12-13H14" stroke="#3297be" stroke-width="9" stroke-dasharray="7 3"/>
    </g>
    <g stroke="none" text-anchor="middle">
      ${cargo?`<text class="dispatch-box" x="${a}" y="${b}" font-size="32">${cargo}</text>`:""}
      <text x="34" y="46" font-size="26">${friend}</text>
    </g>
  </svg>`;
}

export function rescue(map,announce,done) {
  const stage=document.createElement("div");
  stage.className="sea-rescue";
  map.append(stage);
  announce("Освободи черепашек","Освободи трёх черепашек! Нажимай на сети.");
  stage.innerHTML=repeat(3,()=>'<button class="tangled" aria-label="Освободить черепашку">🐢</button>');
  for(const btn of stage.children) btn.onclick=()=>{
    btn.disabled=true;
    Audio.gulp();
    if(!stage.querySelector("button:enabled")) later(()=>{
      announce("Выбери помощника","Выбери помощника! Дельфин ускорит корабль, а черепашка принесёт больше монет.");
      stage.innerHTML='<button data-pet="🐬">🐬<small>Быстрее</small></button><button data-pet="🐢">🐢<small>+5 монет</small></button>';
      for(const choice of stage.children) choice.onclick=()=>{
        Audio.correct();
        stage.remove();
        done(choice.dataset.pet);
      };
    },850);
  };
}

export function fog(map,announce,done) {
  const stage=document.createElement("div");
  stage.className="sea-fog";
  map.append(stage);
  announce("Буйки от 1 до 5","Туман! Зажги буйки по порядку, от одного до пяти.");
  let next=1;
  for (const n of [1,4,2,5,3]) {
    const btn=document.createElement("button");
    btn.textContent=n;
    btn.dataset.number=n;
    stage.append(btn);
    btn.onclick=()=>{
      if(n!==next) {
        Audio.wrong();
        stage.querySelector('[data-number="'+next+'"]').classList.add("forest-hint");
        return;
      }
      btn.disabled=true;
      btn.classList.remove("forest-hint");
      Audio.correct();
      if(++next===6) later(()=>{stage.remove();done();},1000);
    };
  }
}
