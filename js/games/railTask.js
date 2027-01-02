import { goods,engine } from "./cityRailArt.js";
import { svg,tree,repeat } from "./cityPlay.js";
import { shuffle } from "./forestObjects.js";
import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { later,highlight } from "./forest.js";

const bridgePieces=["M15 15H85V85H15Z","M50 7L94 86H6Z","M50 6A44 44 0 1 0 50 94A44 44 0 1 0 50 6"];
const bridgeColors=["#549afa","#ffac34","#e76168"];
const tile=i=>svg(`<path d="${bridgePieces[i]}" fill="${bridgeColors[i]}" stroke="#263b59" stroke-width="6"/>`,"0 0 100 100");
const cross=`<rect width="720" height="420" fill="#98d56e"/>
  ${tree(81,185,.65)}${tree(652,179,.52)}
  <rect x="260" width="216" height="420" fill="#667a8b"/>
  ${repeat(7,i=>`<rect x="277" y="${18+i*61}" width="184" height="30" fill="#fff3cd"/>`)}
  <path d="M0 278H720M0 321H720" stroke="#384454" stroke-width="11"/>
  <g transform="translate(2 80) scale(.92)">${engine}</g>
  <g class="rail-gate"><path d="M490 198H250" stroke="white" stroke-width="20"/>
    <path d="M490 198H250" stroke="#e23b43" stroke-dasharray="30 26" stroke-width="20" stroke-linecap="butt"/></g>
  <circle cx="490" cy="198" r="20" fill="#ffb227" stroke="#183452" stroke-width="7"/>`;
const tunnel=`<rect width="720" height="420" fill="#283454"/>
  <path d="M-70 455A430 430 0 0 1 790 455" fill="#111c34" stroke="#708098" stroke-width="56"/>
  ${repeat(6,i=>`<path d="M${204-i*36} ${272+i*28}H${516+i*36}" stroke="#a56849" stroke-width="14"/>`)}
  <path d="M56 420L300 240M664 420L420 240" stroke="#c1ccdc" stroke-width="15"/>
  <path d="M40 104Q360 281 680 104" stroke="#fddc91" stroke-width="7" fill="none"/>`;
const bridge=`<rect width="720" height="420" fill="#b9ecfc"/>
  ${repeat(6,i=>tree(i*153,250,.72))}
  <rect y="245" width="720" height="175" fill="#47addb"/>
  ${repeat(22,i=>`<path d="M${i*73%680} ${273+i*37%145}q21 13 43 0" fill="none" stroke="#9fe7fb" stroke-width="7"/>`)}
  <path d="M70 384V195H650V384" stroke="#495673" stroke-width="70" fill="none"/>
  <rect x="25" y="115" width="670" height="170" rx="14" fill="#f3ce89" stroke="#824422" stroke-width="12"/>
  <path d="M10 105H710" stroke="#364461" stroke-width="16"/>`;

export function railTask(area,level,freight,done){
  const panel=document.createElement("section");
  panel.className="rail-extra";
  panel.innerHTML='<header class="garage-title"></header><div class="extra-art"></div><footer></footer>';
  area.append(panel);
  const art=panel.children[1],tray=panel.lastChild;
  let voice,focus;
  function ask(title,words){
    panel.firstChild.textContent=title;
    voice=words;
    Speech.say(words);
  }
  function button(label,picture,action,x,y){
    const b=document.createElement("button");
    b.innerHTML=picture;
    b.setAttribute("aria-label",label);
    b.onclick=()=>action(b);
    if(x===undefined)tray.append(b);
    else{
      b.style.left=x/7.2+"%";b.style.top=y/4.2+"%";
      art.append(b);
    }
    return b;
  }
  function miss(b){
    Audio.wrong();
    b.classList.add("shake");
    later(()=>b.classList.remove("shake"),420);
    highlight(focus);
  }
  function finish(){
    panel.inert=true;
    Audio.correct();
    later(()=>{panel.remove();done();},950);
  }
  if(freight){
    ask("Найди груз","Найди груз с картинки! Что мы везём на следующую станцию?");
    const picture=i=>svg(`<g stroke="#163753" stroke-width="4">${goods[level*3+i]}</g>`,"-50 -48 100 96");
    art.innerHTML=svg(`<rect x="96" y="47" width="528" height="305" rx="32" fill="#fffae5" stroke="#975935" stroke-width="18"/>
      <g transform="translate(360 214) scale(3.2)" stroke="#163753" stroke-width="4">${goods[level*3+2]}</g>`,"0 0 720 420");
    for(const i of shuffle([0,1,2])){
      const b=button("Груз "+(i+1),picture(i),key=>{
        if(i!==2)return miss(key);
        key.classList.add("rail-valid");finish();
      });
      if(i===2)focus=b;
    }
  }else if(level===0){
    art.innerHTML=svg(cross,"0 0 720 420");
    ask("Освободи переезд","Шлагбаум закрыт! Помоги зверятам перейти дорогу. Нажми на каждого.");
    let left=3;
    shuffle(["🐢","🐇","🦊"]).forEach((animal,i)=>{
      focus=button(animal,animal,b=>{
        b.disabled=true;
        b.classList.add("rail-away");
        Audio.chirp();
        focus=art.querySelector("button:enabled");
        if(--left)return;
        ask("Зелёный свет!","Включи зелёный сигнал, чтобы поезд мог ехать!");
        ["#e93844","#ffbf28","#18b765"].forEach((color,j)=>{
          const signal=button(["Красный","Жёлтый","Зелёный"][j],"",key=>{
            if(j!==2)return miss(key);
            art.querySelector(".rail-gate").classList.add("open");
            finish();
          });
          signal.className="rail-signal";
          signal.style.background=color;
          if(j===2)focus=signal;
        });
      },253+i*113,305);
    });
  }else if(level===1){
    art.innerHTML=svg(tunnel,"0 0 720 420");
    ask("Освети тоннель","Зажги фонари в тоннеле по порядку, начиная с единицы.");
    let next=1;
    const lamps=shuffle([1,2,3,4,5]).map((n,i)=>{
      const b=button("Фонарь "+n,n,key=>{
        if(n!==next)return miss(key);
        key.disabled=true;Audio.chirp();
        if(++next===6)return finish();
        focus=lamps.find(el=>el.textContent===String(next));
        tray.textContent=String(next);
      },104+i*128,163+42*Math.sin(i*Math.PI/4));
      b.className="rail-lantern";
      return b;
    });
    tray.textContent="1";
    focus=lamps.find(b=>b.textContent==="1");
  }else{
    ask("Почини мост","Мост разобран! Выбирай детали по форме, чтобы восстановить мост.");
    const order=shuffle([0,1,2]);
    art.innerHTML=svg(bridge+order.map((n,i)=>`<g transform="translate(${112+i*188} 138) scale(1.25)"><path class="bridge-hole" d="${bridgePieces[n]}" fill="#704f37" stroke="#fff4e3" stroke-width="6" stroke-dasharray="10 8"/></g>`).join(""),"0 0 720 420");
    const holes=art.querySelectorAll(".bridge-hole");
    let part=0;
    const pieces=bridgePieces.map((_,i)=>button("Деталь "+i,tile(i),key=>{
      if(order[part]!==i)return miss(key);
      holes[part].setAttribute("fill",bridgeColors[i]);
      holes[part].classList.remove("next");
      key.disabled=true;
      Audio.railClack();
      if(++part===3)return finish();
      indicate();
    }));
    function indicate(){
      focus=pieces[order[part]];
      holes[part].classList.add("next");
    }
    indicate();
  }
  return ()=>{Speech.say(voice);if(focus)highlight(focus);};
}
