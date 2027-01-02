import { play, svg, repeat } from "./cityPlay.js";
import { washVehicle } from "./vehicleWash.js";
import { farm, machine, cutter, grainRow, scoop, trailer, mill, sack, rubbish } from "./tractorScenery.js";
import { later, feedback } from "./forest.js";
import { shuffle } from "./forestObjects.js";
import { Progress } from "../progress.js";
import { Audio } from "../audio.js";

const icon=art=>svg(art,"0 0 100 100");
const prompts=[
  "Помой трактор! Потри каждое пятно три раза или подержи на нём губку.",
  "Уберём пшеницу! Нажми на колоски, и трактор скосит целый ряд.",
  "Пора в мастерскую! Нажми на сломанные детали, чтобы их снять.",
  "Перетащи новые детали на свои места на тракторе.",
  "Выкопаем пруд! Нажимай на кучки земли, чтобы трактор копал ковшом.",
  "Нажми на каплю, чтобы наполнить пруд водой!",
  "Очистим полянку! Нажимай на мусор, и трактор соберёт его в прицеп.",
  "Рассортируй мусор! Перетащи коробки и бутылки в баки с такими же картинками.",
  "Снова за урожаем! Нажимай на номера рядов по порядку, начиная с единицы.",
  "Перетащи мешки с зерном на мельницу, чтобы получилась мука.",
  "Нажми на печку, чтобы испечь хлеб!",
  "Какой румяный хлеб! Синий трактор отлично потрудился!"
];
const garage=`<rect width="720" height="480" fill="#446580"/>
  <rect x="28" y="24" width="664" height="385" rx="15" fill="#bfdbe1"/>
  ${repeat(8,i=>`<path d="M37 ${48+i*46}h646" stroke="#a2c3cc" stroke-width="8"/>`)}
  <path d="M0 413H720" stroke="#f8c039" stroke-width="23"/>
  <path d="M0 413H720" stroke="#25354c" stroke-dasharray="30 33" stroke-linecap="butt" stroke-width="23"/>`;

export function tractorWork(area,game,finish,start){
  const ui=play(area,game);
  const {stage,tools,button,drag,scene,step,say,wrong}=ui;
  const {parts,id}=game.config;
  const full=`<g transform="translate(39 46) scale(.76)">${machine(parts)}</g>`;
  const route=[wash,()=>harvest(false),()=>repair([8,9,4,5]),dig,wash,clean,sort,
    ()=>repair([0,1,3,7,8,9]),wash,()=>harvest(true),bake];
  const badges=["🧽","🌾","🔧","🚜","🧽","🌳","♻️","🔧","🧽","🌾","🍞"];
  let index=start;
  area.classList.add("tractor-work");
  const release=game.destroy;
  game.destroy=()=>{area.classList.remove("tractor-work");release();};
  function begin(){
    step(index,badges);
    route[index]();
  }
  function next(){
    Audio.correct();
    index++;
    Progress.savePuzzle(id,{work:index});
    later(begin,850);
  }
  function meter(symbol,n){
    const value=document.createElement("div");
    value.className="work-count";
    tools.append(value);
    function show(i){value.textContent=`${symbol} ${i}/${n}`;}
    show(0);
    return show;
  }
  function wash(){
    scene(farm()+`<rect y="352" width="720" height="128" fill="#6ec7d5"/>
      ${repeat(10,i=>`<ellipse cx="${i*81}" cy="418" rx="80" ry="17" fill="#fff7"/>`)}${full}`);
    say("Вымой трактор",prompts[0],".cp-tools button");
    const spots=[[171,118],[289,141],[431,119],[174,304],[375,239],[564,212],[536,339]];
    washVehicle(area,ui,spots,()=>{
      say("Сияет чистотой!");
      next();
    });
  }
  function repair(indices){
    scene(garage+full);
    const broken=indices.map(i=>{
      const part=stage.querySelector(".t-part-"+i);
      const {x,y,width,height}=part.getBBox();
      const cx=x+width/2,cy=y+height/2;
      const preview=svg(`<g stroke="#1a304a" stroke-width="6">${parts[i][1]}</g>`,`${x-6} ${y-6} ${width+12} ${height+12}`);
      part.classList.add("worn-out");
      return {i,part,preview,x:39+cx*.76,y:46+cy*.76};
    });
    let count=0;
    say("Сними детали",prompts[2],".cp-broken");
    for(const {i,part,x,y} of broken){
      const b=button("Снять · "+parts[i][0],"⚡",()=>{
        b.remove();
        Audio.railClack();
        part.classList.replace("worn-out","empty-part");
        if(++count===indices.length)install();
      },x,y,80);
      b.className="cp-broken";
    }
    function install(){
      say("Поставь новые детали",prompts[3],".cp-tools button:enabled");
      for(const {i,part,preview} of shuffle(broken)){
        const b=button(parts[i][0],preview);
        b.dataset.part=i;
        drag(b,part,()=>{
          part.classList.remove("empty-part");
          part.classList.add("cp-fitted");
          Audio.railClack();
          if(!--count)next();
        });
      }
    }
  }

  // Keep the destination in SVG coordinates, independently of screen size.
  function driver(attachment,scale,x,y){
    return `<g class="work-driver" style="transform:translate(${x}px,${y}px)"><g transform="scale(${scale})">${machine(parts,attachment)}</g></g>`;
  }
  function drive(x,y,ms,arrive){
    const vehicle=stage.querySelector(".work-driver");
    const to=`translate(${x}px,${y}px)`;
    vehicle.classList.add("moving");
    vehicle.animate([{transform:vehicle.style.transform},{transform:to}],{duration:ms,easing:"ease-in-out"});
    vehicle.style.transform=to;
    Audio.whoosh();
    later(()=>{
      vehicle.classList.remove("moving");
      arrive();
    },ms);
  }
  function harvest(final){
    const rows=final?5:4;
    const order=final?shuffle([1,2,3,4,5]):[1,2,3,4];
    const y=i=>final?205+61*i:217+74*i;
    const chaff=repeat(8,i=>`<ellipse class="chaff" cx="942" cy="215" rx="28" ry="15" fill="#ffdf4f" stroke="#ad611b" style="animation-delay:-${i*.11}s"/>`);
    scene(farm(final)+repeat(rows,i=>grainRow(i,y(i)))+driver(cutter+chaff,.132,0,y(0)-60),final);
    let count=0,busy=false;
    const show=meter("🌾",rows);
    const sacks=document.createElement("div");
    sacks.className="grain-store";
    sacks.innerHTML=repeat(rows,()=>icon(sack));
    tools.append(sacks);
    const hint=()=>say(final?`Найди ряд ${count+1}`:"Убери пшеницу",prompts[final?8:1],final?".work-row.wanted":".work-row:enabled");
    const crops=stage.querySelectorAll(".crop");
    const buttons=order.map((n,i)=>{
      const row=button("Ряд "+n,`<span>${final?n:"🌾"}</span>`,()=>{
        if(busy)return;
        if(final&&n!==count+1)return wrong(row);
        busy=true;
        row.disabled=true;
        row.classList.remove("wanted");
        drive(0,y(i)-60,460,()=>{
          crops[i].classList.add("cutting");
          stage.querySelector(".work-driver").classList.add("reaping");
          drive(490,y(i)-60,1700,()=>{
            stage.querySelector(".work-driver").classList.remove("reaping");
            sacks.children[count].classList.add("stored");
            Audio.chirp();
            show(++count);
            row.firstChild.textContent="✓";
            if(count===rows){next();return;}
            drive(0,y(i)-60,740,()=>{
              busy=false;
              if(final){
                buttons[order.indexOf(count+1)].classList.add("wanted");
                say(`Найди ряд ${count+1}`,"",".work-row.wanted");
              }
            });
          });
        });
      },360,y(i)-16,704);
      row.className="work-row";
      return row;
    });
    if(final)buttons[order.indexOf(1)].classList.add("wanted");
    hint();
  }

  function dig(){
    const patches=[[358,229],[480,205],[592,258],[397,351],[539,371]];
    scene(farm()+`<ellipse cx="474" cy="293" rx="213" ry="141" fill="#bd8848" stroke="#ffdb83" stroke-width="12" stroke-dasharray="13 15"/>
      <g class="excavation"></g>`+driver(scoop,.25,3,247));
    const show=meter("🚜",patches.length);
    say("Выкопай пруд",prompts[4],".work-soil");
    let count=0,busy=false;
    const ground=stage.querySelector(".excavation");
    const arm=stage.querySelector(".farm-arm");
    patches.forEach(([x,y])=>{
      const b=button("Земля",icon(`<path d="M4 78Q4 47 20 44Q46-12 72 41Q95 45 97 78Z" fill="#ad6132" stroke="#673425" stroke-width="6"/>
        <path d="M21 57L42 35M58 54L71 67" stroke="#ffbe74" stroke-width="9"/>`),()=>{
        if(busy)return;
        busy=true;
        drive(x-276,y-99,720,()=>{
          arm.classList.add("digging");
          later(()=>{
            b.remove();
            Audio.railClack();
            ground.insertAdjacentHTML("beforeend",`<ellipse cx="${x}" cy="${y}" rx="72" ry="59" fill="#804529"/><ellipse cx="${x}" cy="${y+9}" rx="62" ry="44" fill="#633828"/>`);
            show(++count);
          },480);
          later(()=>{
            arm.classList.remove("digging");
            if(count<patches.length){busy=false;return;}
            drive(0,247,750,fill);
          },1350);
        });
      },x,y,114);
      b.className="cp-clear work-soil";
    });
    function fill(){
      tools.replaceChildren();
      say("Наполни пруд",prompts[5],".pond-fill");
      button("Вода","💧",()=>{
        tools.replaceChildren();
        Audio.gulp();
        ground.innerHTML=`<g class="pond-rise"><ellipse cx="474" cy="293" rx="207" ry="137" fill="#47b8da" stroke="#c1fcff" stroke-width="11"/>
          ${repeat(7,i=>`<path d="M${355+i*37} ${222+i%3*70}q21 13 42 0" fill="none" stroke="#bceff9" stroke-width="7"/>`)}
          <g class="farm-ducks">${repeat(3,i=>`<text x="${360+i*76}" y="${299+i%2*37}" font-size="${i?58:86}">🦆</text>`)}</g></g>`;
        later(next,1750);
      }).className="pond-fill cp-ring";
    }
  }

  function clean(){
    const coords=[[293,204],[458,211],[628,219],[332,367],[487,352],[638,379]];
    scene(farm()+`<path d="M0 416Q220 366 720 445" fill="none" stroke="#e9c780" stroke-width="76"/>
      ${repeat(18,i=>`<g transform="translate(${i*93%705} ${170+i*43%295})"><path d="M0 6l-7-10M0 6l7-10" stroke="#46894c" stroke-width="6"/><circle cy="-4" r="6" fill="#fff3b3"/></g>`)}
      `+driver(trailer+'<g class="work-load"></g>',.165,120,225));
    const show=meter("♻️",6);
    say("Собери мусор",prompts[6],".work-trash");
    const cargo=stage.querySelector(".work-load");
    let count=0,busy=false;
    const types=shuffle([0,1,0,1,0,1]);
    coords.forEach(([x,y],i)=>{
      const type=types[i];
      const b=button(type?"Бутылка":"Коробка",icon(rubbish[type]),()=>{
        if(busy)return;
        busy=true;
        drive(x-151,y-44,840,()=>{
          const rect=stage.getBoundingClientRect();
          const destX=-600+count%3*188,destY=12-120*Math.floor(count/3);
          const dx=(-151+(destX+79)*.165)*rect.width/720;
          const dy=(-44+(destY+79)*.165)*rect.height/480;
          b.animate([{transform:"none"},{transform:`translate(${dx*.5}px,${-rect.height*.25}px) scale(.7)`},
            {transform:`translate(${dx}px,${dy}px) scale(.3)`}],{duration:570,fill:"forwards"});
          Audio.whoosh();
          later(()=>{
            b.remove();
            cargo.insertAdjacentHTML("beforeend",`<g transform="translate(${destX} ${destY}) scale(1.58)">${rubbish[type]}</g>`);
            Audio.railClack();
            show(++count);
            if(count===coords.length)drive(865,317,1100,next);
            else busy=false;
          },570);
        });
      },x,y,104);
      b.className="work-trash cp-clear";
    });
  }
  function sort(){
    scene(farm()+`<rect y="364" width="720" height="116" fill="#d2c292"/>`);
    say("Разложи по бакам",prompts[7],".cp-tools button:enabled");
    const bins=rubbish.map((art,i)=>{
      const bin=button(i?"Пластик":"Бумага",icon(`<path d="M12 16H88L80 96H20Z" fill="${i?"#148ac9":"#d48638"}" stroke="#24415a" stroke-width="4"/>
        <rect x="4" y="6" width="92" height="15" rx="4" fill="#28495b"/><circle cx="50" cy="56" r="29" fill="white"/>
        <g transform="translate(27 33) scale(.46)">${art}</g>`),null,206+308*i,276,258);
      bin.className="work-bin cp-clear";
      return bin;
    });
    let count=0;
    for(const i of shuffle([0,1,1,0,0,1])){
      const b=button(i?"Бутылка":"Коробка",icon(rubbish[i]));
      drag(b,bins[i],()=>{
        bins[i].animate([{scale:1},{scale:"1.09 .9"},{scale:1}],330);
        Audio.chirp();
        if(++count===6)next();
      });
    }
  }
  function bake(){
    scene(farm(true)+`<g class="work-mill">${mill}</g>
      <path d="M0 415H720" stroke="#e8bf82" stroke-width="72"/>
      <g transform="translate(353 185) scale(.43)">${machine(parts)}</g><g class="flour"></g>`,true);
    say("На мельницу",prompts[9],".cp-tools button:enabled");
    let count=0;
    for(let i=0;i<4;i++){
      const b=button("Зерно",icon(sack));
      drag(b,stage.querySelector(".work-mill"),()=>{
        Audio.gulp();
        stage.querySelector(".flour").insertAdjacentHTML("beforeend",`<g transform="translate(${283+count*78} 354) scale(.82)">${sack.replace("#efb660","#fff4d7")}</g>`);
        if(++count===4)later(oven,1100);
      });
    }
  }
  function oven(){
    const loaf=`<path d="M2 81Q-5 4 99 6T197 81Q110 111 2 81" fill="#eda64a" stroke="#9d4c22" stroke-width="7"/>
      <path d="M49 28l16 30M94 21l17 30M140 25l16 29" stroke="#ffdf94" stroke-width="12"/>`;
    scene(farm(true)+`<rect y="300" width="720" height="180" fill="#dab489"/>
      <path d="M113 376V248Q113 57 360 57T607 248V376Z" fill="#cb6744" stroke="#743630" stroke-width="13"/>
      <path d="M145 201H575M207 126H513M120 275H597M257 86V124M449 86V124M549 207V270M182 207V270" stroke="#ffae7a" stroke-width="13"/>
      <path d="M194 363V285Q194 159 360 159T526 285V363Z" fill="#381e2b" stroke="#74312c" stroke-width="13"/>
      <rect x="59" y="362" width="602" height="42" rx="15" fill="#9d6851" stroke="#583736" stroke-width="9"/>
      <g class="oven-bread"></g>`,true);
    say("Испеки хлеб",prompts[10],".oven-start");
    const start=button("Печка","🔥",()=>{
      start.remove();
      Audio.whoosh();
      stage.querySelector(".oven-bread").innerHTML=`<ellipse cx="360" cy="303" rx="148" ry="55" fill="#ff9442"/>
        <g transform="translate(261 250)"><g class="baking">${loaf}</g></g>`;
      later(()=>{
        scene(farm(true)+`<g transform="translate(30 235) scale(.51)">${machine(parts)}</g>
          <g transform="translate(440 152) scale(.69)">${mill}</g>
          <g transform="translate(268 292) scale(1.6)">${loaf}</g>`,true);
        step(route.length,badges);
        say("Хлеб готов!");
        Progress.savePuzzle(id,null);
        Progress.complete(id);
        feedback(prompts[11],finish,2400);
      },1750);
    },360,275,138);
    start.className="oven-start cp-ring";
  }
  begin();
}
