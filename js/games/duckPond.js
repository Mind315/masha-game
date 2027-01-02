import { play, svg, repeat, tree } from "./cityPlay.js";
import { shuffle } from "./forestObjects.js";
import { Audio } from "../audio.js";
import { feedback, later } from "./forest.js";

const bows=["#ea4662","#446aff","#aa43d6"];
function duck(color="",adult=false){
  return svg(`<ellipse cx="93" cy="154" rx="83" ry="12" fill="#08718c55"/>
    <g stroke="#754126" stroke-width="5" fill="${adult?"#fffaf0":"#ffdc50"}">
      <path d="M75 80Q43 102 13 77Q3 159 99 155Q164 153 158 93L122 74Z"/>
      <path d="M107 93C63 72 88 17 111 19Q96 14 107 4L130 14C176 13 189 86 143 100" />
      <path d="M160 61Q178 70 191 64Q198 86 158 84Z" fill="#ff8928"/>
      <path class="duck-wing" d="M109 116Q97 147 50 125L34 106Q54 111 72 100Q100 88 109 116" fill="${adult?"#e2edf6":"#ffb438"}"/>
      <ellipse cx="142" cy="48" rx="7" ry="10" fill="#342e37"/><circle cx="144" cy="45" r="3" fill="white" stroke="none"/>
      <ellipse cx="126" cy="70" rx="12" ry="6" fill="#f99770" stroke="none"/>
      ${color?`<path d="M90 95Q44 58 49 98Q50 132 90 106Q135 134 134 96Q130 63 90 95" stroke="white" fill="${color}"/>
        <circle cx="92" cy="100" r="10" fill="${color}" stroke="#33364c"/>`:""}
    </g>`,"0 0 202 175");
}
const nest=svg(`<ellipse cx="100" cy="69" rx="91" ry="43" fill="#a56336" stroke="#764221" stroke-width="7"/>
  <ellipse cx="100" cy="57" rx="78" ry="29" fill="#754021" stroke="#e8aa58" stroke-width="9"/>
  ${repeat(10,i=>`<path d="M${18+i*16} ${71+14*Math.sin(i/3)}l17 14" stroke="#ffd076" stroke-width="5"/>`)}`,"0 0 200 130");
const cracks=["M55 8L43 34L59 43","M59 43L46 60L20 52","M46 60L65 77L87 64","M65 77L49 96L55 117"];
const egg=n=>svg(`<path d="M50 4C10 4-25 116 50 116S90 4 50 4" fill="#fff9dc" stroke="#956044" stroke-width="5"/>
  <path d="M24 50Q28 29 44 21" stroke="white" stroke-width="10" fill="none"/>
  ${repeat(n,i=>`<path d="${cracks[i]}" stroke="#88513b" stroke-width="5" fill="none"/>`)}`,"0 0 100 122");
const positions=[[[136,180],[365,310],[574,172]],[[172,158],[501,141],[215,349],[566,338]],
  [[115,145],[362,153],[607,145],[224,346],[493,350]]];
function pond(level){
  const water=["#57c6db","#56bdae","#628bd5"][level];
  return `<rect width="720" height="480" fill="${["#bae98b","#ffd485","#8fbe96"][level]}"/>
    ${repeat(9,i=>tree(i*95,92+i%2*13,.51))}
    <path d="M0 123Q80 49 231 78T480 77Q618 52 720 105V422Q575 495 391 442T0 449Z" fill="${water}" stroke="#fef3c9" stroke-width="13"/>
    ${repeat(23,i=>`<path d="M${i*113%690} ${124+i*79%297}q14 8 35 0" fill="none" stroke="#ffffff66" stroke-width="5"/>`)}
    ${repeat(4,i=>`<g transform="translate(${i%2?685:35} ${i<2?145:400})">
      <ellipse rx="39" ry="19" fill="#258966"/><path d="M-23-18Q-9 10 0-30Q9 10 23-18Q19 22-23-18" fill="#ffaccd" stroke="#fee0ef" stroke-width="6"/></g>`)}`;
}

export const DuckPond={
  icon:duck(bows[0]),
  start(area,complete){
    const {scene,button,drag,step,say,wrong}=play(area,this);
    let level=0,places,colors,stages;
    const point=(label,art,[x,y],size,fn)=>{
      const b=button(label,art,fn,x,y,size);
      b.className="cp-clear pond-item";
      return b;
    };
    function startLevel(){
      places=positions[level];
      colors=shuffle(places.map((_,i)=>bows[i%(level+1)]));
      stages=[collect,hatch,feed];
      if(level>0)stages.push(clean);
      stages.push(swim,home);
      run(0);
    }
    function run(index){
      scene(pond(level),level===2);
      step(index,stages.map(fn=>fn.badge));
      let pending=places.length;
      const task=(title,voice,selector)=>say(`${level+1}/3 · ${title}`,voice,selector);
      const done=()=>{
        Audio.chirp();
        if(--pending)return;
        Audio.correct();
        if(index+1<stages.length)later(()=>run(index+1),1000);
        else if(level<2)feedback("Утята дома! Отправляемся на следующий пруд!",()=>{level++;startLevel();},1500);
        else feedback("Все утиные семьи снова вместе!",complete,1900);
      };
      stages[index](task,done);
    }
    function collect(task,done){
      task("В гнездо","Собери яйца в гнездо. Перетащи каждое яичко!",".duck-egg");
      const basket=button("Гнездо",nest);
      basket.className="duck-nest";
      places.forEach((xy,i)=>{
        const b=point("Яйцо",egg(0),xy,113);
        b.classList.add("duck-egg");
        drag(b,basket,()=>{
          b.remove();
          basket.insertAdjacentHTML("beforeend",`<i style="left:${8+i*65/(places.length-1)}%">${egg(0)}</i>`);
          done();
        });
      });
    }
    function hatch(task,done){
      task("Тук-тук!","Постучи по скорлупке, чтобы вылупились утята!",".shell");
      places.forEach(([x,y],i)=>{
        point("Гнездо",nest,[x,y+39],161).style.pointerEvents="none";
        let hits=0;
        const b=point("Скорлупка",egg(0),[x,y],120,()=>{
          if(++hits<3+level){
            b.innerHTML=egg(hits);
            b.animate([{rotate:"-10deg"},{rotate:"12deg"},{rotate:"0deg"}],230);
            Audio.railClack();
          }else{
            b.onclick=null;b.classList.remove("shell");
            b.innerHTML=duck(colors[i]);
            b.classList.add("hatched");
            done();
          }
        });
        b.classList.add("shell");
      });
    }
    function feed(task,done){
      task("Угости утят","Посмотри, кто что хочет съесть. Перетащи угощение к утёнку!",".cp-tools button:enabled");
      const foods=shuffle(["🌽","🥬","🍓","🍎","🥕"]).slice(0,level+1);
      const menu=shuffle(places.map((_,i)=>foods[i%foods.length]));
      const birds=places.map((xy,i)=>{
        const b=point(menu[i],duck(colors[i])+`<i>${menu[i]}</i>`,xy,151);
        b.classList.add("hungry");
        return b;
      });
      for(const food of foods){
        const targets=birds.filter((_,i)=>menu[i]===food);
        const item=button(food,food);
        drag(item,targets,(_,bird)=>{
          bird.dataset.filled="";
          bird.querySelector("i").textContent="💗";
          bird.classList.remove("hungry");
          item.disabled=targets.every(t=>t.hasAttribute("data-filled"));
          done();
        });
      }
    }
    function clean(task,done){
      task("Чистый пруд","В пруду мусор! Перетащи его в ведёрко.",".litter");
      const bin=button("Ведро",svg(`<path d="M16 40Q47-24 84 40" fill="none" stroke="#283957" stroke-width="7"/>
        <path d="M12 38H88L76 93H24Z" fill="#308ace" stroke="#184572" stroke-width="6"/><ellipse cx="50" cy="38" rx="39" ry="12" fill="#183c68" stroke="#7eeaff" stroke-width="7"/>
        <path d="M33 59L36 79" stroke="#95e5fb" stroke-width="7"/>`,"0 0 100 100"));
      places.forEach((xy,i)=>{
        const b=point("Мусор",["🥫","📦","🛍️","📰","🥤"][i],xy,111);
        b.classList.add("litter");
        drag(b,bin,()=>{b.remove();done();});
      });
    }
    function swim(task,done){
      const path=shuffle(places);
      let next=1;
      const leader=point("Уточка",duck("",true),[57,271],110);
      leader.classList.add("duck-leader");
      leader.style.pointerEvents="none";
      const guide=button("Следующее число","1");
      guide.className="duck-number";
      task("По кувшинкам","Помоги утятам переплыть пруд! Нажимай на кувшинки по порядку, начиная с единицы.",".lily.current");
      const pads=path.map(([x,y],i)=>{
        const b=button(String(i+1),String(i+1),()=>{
          if(i+1!==next)return wrong(b);
          b.classList.remove("current");
          b.textContent="✓";
          b.disabled=true;
          leader.style.left=x/7.2+"%";leader.style.top=y/4.8+"%";
          next++;
          if(pads[i+1])pads[i+1].classList.add("current");
          guide.textContent=next<=places.length?next:"✓";
          done();
        },x,y,115);
        b.className=i?"lily":"lily current";
        return b;
      });
    }
    function home(task,done){
      task("К маме",level?"Найди каждому утёнку маму с таким же бантиком!":"Собери утят вокруг мамы!",".duck-baby");
      const moms=bows.slice(0,level+1).map((color,j)=>{
        const b=point("Мама "+(j+1),duck(color,true),[(j+1)*720/(level+2),135],190);
        b.classList.add("duck-mom");
        return b;
      });
      const totals=moms.map(()=>0);
      colors.forEach((color,i)=>{
        const j=bows.indexOf(color);
        const b=point("Утёнок "+(j+1),duck(color),[(i+.5)*720/colors.length,344+i%2*46],133);
        b.classList.add("duck-baby");
        drag(b,moms[j],()=>{
          b.remove();
          moms[j].insertAdjacentHTML("beforeend",`<i style="left:${totals[j]++*30}%">${duck(color)}</i>`);
          done();
        });
      });
    }
    [collect,hatch,feed,clean,swim,home].forEach((fn,i)=>fn.badge=["🥚","🐣","🌽","💧","🌸","🦆"][i]);
    startLevel();
  }
};
