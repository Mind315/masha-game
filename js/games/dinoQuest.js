import { Audio } from "../audio.js";
import { Speech } from "../speech.js";
import { shuffle } from "./forestObjects.js";
import { seaItems } from "./plesioArt.js";

const themes={
  rex:{
    guide:"Нажми на мясо! Рекс сам побежит и перепрыгнет через пропасть.",
    titles:["Раскопки","Яйца в гнёзда","Под листочками"],
    voices:["Проведи пальчиком по земле! Найди спрятанные косточки.","Перетащи каждое яйцо в гнездо такого же цвета.","Найди пары одинаковых динозавриков под листочками!"],
    cover:"🍃",cards:["🦕","🦖","🐊","🦎"],
    hidden:"🦴",mask:"🌱",item:"Яйцо",place:"Гнездо"
  },
  plesio:{
    guide:"Нажми на рыбку! Плезиозавр сам подплывёт к ней.",
    titles:["Освободи рыбок","Жемчужины","Чьи ракушки?"],
    voices:["Лопни пузырьки и освободи маленьких рыбок! Можно провести по ним пальчиком.","Разложи жемчужины по ракушкам такого же цвета.","Найди одинаковых морских друзей в ракушках!"],
    cover:"🐚",cards:["🐳","🐬","🐙","🐢"],
    hidden:seaItems.fish,mask:"",item:"Жемчужина",place:"Ракушка"
  },
  ptero:{
    guide:"Нажми на звёздочку! Птеродактиль сам подлетит к ней.",
    titles:["Разгони тучки","Звёздочки","За облаками"],
    voices:["Разгони тучки пальчиком, чтобы появилось солнышко!","Перетащи каждую звёздочку на облачко такого же цвета.","Найди пары одинаковых картинок за облаками!"],
    cover:"☁️",cards:["🌈","🌙","🌞","🌟"],
    hidden:"☀️",mask:"☁️",item:"Звезда",place:"Облако"
  }
};
export const guideFor=id=>themes[id].guide;
const colors=["#ee4562","#327bea","#ffbe13","#32bb75"];
const paths={
  rex:["M50 7C22 7-13 91 50 91S78 7 50 7Z","M6 38Q50 54 94 38L80 78Q50 96 20 78Z"],
  plesio:["M50 10A40 40 0 1 1 49.9 10Z","M50 87Q-14 40 13 32Q17 10 34 19Q50-4 66 19Q83 10 87 32Q114 40 50 87Z"],
  ptero:["M50 6L63 34L95 39L72 61L78 93L50 77L22 93L28 61L5 39L37 34Z","M21 77C-4 77 0 41 22 42C22 6 72 5 76 41C104 35 103 77 82 77Z"]
};
function token(id,i,place){
  const detail=place?{rex:"M20 53L40 72M40 56L58 74M60 55L75 68",plesio:"M50 78L23 38M50 78V23M50 78L77 38",ptero:"M26 50Q27 36 42 32"}[id]:"M37 42Q39 34 45 32";
  return `<svg viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
    <path d="${paths[id][Number(place)]}" fill="${colors[i]}" stroke="#fff" stroke-width="5"/>
    <path d="${detail}" stroke="#fff9" stroke-width="6" fill="none"/></svg>`;
}

// One short activity halfway through each route. The route resumes at the same stop.
export function quests(root,id,title,later){
  const theme=themes[id];
  let help=null;
  function play(level,resume){
    const type=(level-1)%3, tier=Math.floor((level-1)/3);
    const previous=title.textContent;
    const overlay=document.createElement("section");
    overlay.className="dino-quest";
    overlay.dataset.kind=["clear","sort","pairs"][type];
    overlay.innerHTML='<div class="quest-panel"><div class="quest-board"></div><div class="quest-score" aria-live="polite"></div></div>';
    root.append(overlay);
    const board=overlay.querySelector(".quest-board"),score=overlay.querySelector(".quest-score");
    title.textContent=theme.titles[type];
    let count=0,total=2+tier;
    let hint=()=>board.querySelector("button:enabled");
    help=()=>{
      Speech.say(theme.voices[type]);
      hint()?.animate([{scale:1},{scale:1.13},{scale:1}],{duration:480,iterations:2});
    };
    Speech.say(theme.voices[type]);
    function update(){
      score.textContent=`${count} / ${total}`;
    }
    function award(){
      count++;
      update();
      if(count!==total){Audio.chirp();return;}
      overlay.inert=true;
      Audio.star();
      later(()=>{
        overlay.remove();
        title.textContent=previous;
        help=null;
        resume();
      },1100);
    }
    function button(label,html){
      const b=document.createElement("button");
      b.setAttribute("aria-label",label);
      b.innerHTML=html;
      board.append(b);
      return b;
    }
    if(type===0){
      total*=2;
      board.style.setProperty("--cols",total===6?3:2);
      for(let i=0;i<total;i++){
        const b=button(theme.titles[0]+" "+(i+1),`<span>${theme.hidden}</span><i>${theme.mask}</i>`);
        b.onclick=()=>{
          b.disabled=true;
          b.classList.add("found");
          award();
        };
      }
      // Sample the whole stroke so a quick swipe also catches the middle bubbles.
      let stroke;
      function sweep(e){
        if(!stroke || stroke.id!==e.pointerId)return;
        const dx=e.clientX-stroke.x,dy=e.clientY-stroke.y;
        const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/14));
        for(let i=1;i<=steps;i++){
          const b=document.elementFromPoint(stroke.x+dx*i/steps,stroke.y+dy*i/steps)?.closest("button");
          if(b && board.contains(b) && !b.disabled)b.click();
        }
        stroke.x=e.clientX;stroke.y=e.clientY;
      }
      board.onpointerdown=e=>{
        if(e.button!==0||stroke)return;
        board.setPointerCapture(e.pointerId);
        stroke={id:e.pointerId,x:e.clientX,y:e.clientY};
        sweep(e);
      };
      board.onpointermove=sweep;
      board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{
        if(stroke?.id===e.pointerId)stroke=null;
      };
    }else if(type===1){
      board.style.setProperty("--cols",total);
      const indices=Array.from({length:total},(_,i)=>i);
      let selected=null,drag=null;
      const slots=indices.map(i=>{
        const slot=button(theme.place+" "+(i+1),token(id,i,true));
        slot.className="quest-slot";
        slot.onclick=()=>{
          if(!selected)return help();
          if(+selected.dataset.piece!==i){
            Audio.wrong();
            slot.animate([{rotate:"0deg"},{rotate:"12deg"},{rotate:"0deg"}],260);
            return;
          }
          slot.disabled=selected.disabled=true;
          slot.insertAdjacentHTML("beforeend",selected.innerHTML);
          selected=null;
          award();
        };
        return slot;
      });
      hint=()=>selected?slots[+selected.dataset.piece]:board.querySelector(".quest-piece:enabled");
      for(const i of shuffle(indices)){
        const b=button(theme.item+" "+(i+1),token(id,i,false));
        b.className="quest-piece";
        b.dataset.piece=i;
        function select(){
          selected?.classList.remove("chosen");
          selected=b;
          b.classList.add("chosen");
        }
        b.onclick=e=>{if(!e.detail)select();};
        b.onpointerdown=e=>{
          if(e.button!==0||drag)return;
          b.setPointerCapture(e.pointerId);
          select();
          drag={id:e.pointerId,x:e.clientX,y:e.clientY};
        };
        b.onpointermove=e=>{
          if(drag?.id===e.pointerId)b.style.translate=`${e.clientX-drag.x}px ${e.clientY-drag.y}px`;
        };
        b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
          if(drag?.id!==e.pointerId)return;
          drag=null;
          b.style.translate="";
          if(e.type!=="pointerup")return;
          const slot=slots.find(s=>{
            const r=s.getBoundingClientRect();
            return Math.abs(e.clientX-r.left-r.width/2)<r.width*.56 && e.clientY>=r.top-15 && e.clientY<=r.bottom+15;
          });
          slot?.click();
        };
      }
    }else{
      let first,locked=true;
      board.style.setProperty("--cols",total===3?3:2);
      const cards=theme.cards.slice(0,total);
      for(const icon of shuffle([...cards,...cards])){
        const b=button("Карточка",icon);
        b.dataset.face=icon;
        b.onclick=()=>{
          if(locked||first===b)return;
          b.textContent=icon;
          b.classList.add("shown");
          Audio.click();
          if(!first){first=b;return;}
          if(first.dataset.face===icon){
            first.disabled=b.disabled=true;
            first=null;
            award();
          }else{
            locked=true;
            later(()=>{
              for(const card of [first,b]){
                card.textContent=theme.cover;
                card.classList.remove("shown");
              }
              locked=false;first=null;
            },950);
          }
        };
      }
      hint=()=>[...board.children].find(b=>!b.disabled&&b!==first&&(!first||b.dataset.face===first.dataset.face));
      later(()=>{
        for(const b of board.children)b.textContent=theme.cover;
        locked=false;
      },2300+400*tier);
    }
    update();
  }
  return {play,get help(){return help;}};
}
