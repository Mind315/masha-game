import { play, tree, svg, repeat, wheel } from "./cityPlay.js";
import { Audio } from "../audio.js";
import { feedback, later } from "./forest.js";

const cab=`<path d="M16 91V44L48 6H103V95Z" fill="#ffb629"/>
  <path d="M29 46L55 15H89V46Z" fill="#85dafa"/>
  <path d="M32 65H57" stroke="#fff9cd" stroke-width="12"/>`;
const tracks=`<rect x="4" y="106" width="211" height="51" rx="26" fill="#34475c"/>
  ${repeat(5,i=>wheel(28+i*41,132,17))}`;
const digger=`<g stroke="#293b50" stroke-width="5">
  ${tracks}<rect x="12" y="69" width="193" height="43" rx="9" fill="#ffab23"/>
  <path d="M86 89V13H156L177 88Z" fill="#fcb62c"/>
  <path d="M99 24H147L159 71H99Z" fill="#89d6ea"/>
  <path d="M32 84h31m-31 13h31"/>
  <g class="dig-arm">
    <path d="M175 84L223-31L341 116" stroke-width="29" fill="none"/>
    <path d="M175 84L223-31L341 116" stroke="#ffb326" stroke-width="19" fill="none"/>
    <path d="M330 97L358 117L351 154H285Q282 130 315 123Z" fill="#ff8d26"/>
    <circle cx="223" cy="-31" r="11" fill="#ffe175"/>
  </g></g>`;
const truck=body=>`<g stroke="#263952" stroke-width="5">
  <path d="M12 85H289V108H12Z" fill="#455675"/>${cab}${body}
  ${wheel(57,107)}${wheel(193,107)}${wheel(253,107)}</g>`;
const dump=truck('<g class="dump-load"></g><path d="M103 10H302L275 88H117Z" fill="#f49923"/><path d="M144 27l8 40m40-40v40m48-40-8 40" stroke="#9e6124" stroke-width="10"/>');
const mixer=truck(`<g transform="translate(193 26) rotate(-17)">
  <path d="M-78-25L-41-55H39L82-22V24L36 55H-39L-78 24Z" fill="#fff6de"/>
  <path d="M-49-46L-20 47M-5-49L24 48M40-43L63 26" stroke="#f4712b" stroke-width="19"/></g>
  <path d="M258 9L343 104H322L245 18Z" fill="#687990"/>`);
const crane=`<g stroke="#795020" stroke-width="5">
  <rect x="56" y="41" width="42" height="350" fill="#ffce49"/>
  ${repeat(7,i=>`<path d="M57 ${52+46*i}l40 23-40 23" fill="none"/>`)}
  <rect x="13" y="12" width="666" height="36" rx="6" fill="#ffb624"/>
  ${repeat(15,i=>`<path d="M${18+44*i} 13l22 33 22-33" fill="none"/>`)}
  <rect x="46" y="60" width="77" height="58" rx="6" fill="#94def1" stroke-width="9"/>
  <path d="M23 398H138" stroke="#34435c" stroke-width="26"/></g>`;
const windowArt=`<rect x="-45" y="-42" width="90" height="84" rx="6" fill="#87d4ed" stroke="#fffbec" stroke-width="9"/>
  <path d="M-44 0H44M0-40V40" stroke="#fff" stroke-width="6"/>`;
const door=`<rect x="-39" y="-51" width="78" height="105" rx="5" fill="#895235" stroke="#593823" stroke-width="6"/>
  <rect x="-25" y="-37" width="50" height="38" fill="#93d4ee"/><circle cx="20" cy="21" r="7" fill="#ffe665"/>`;
const base=`<rect x="138" y="374" width="490" height="36" rx="7" fill="#8d939d" stroke="#48546a" stroke-width="6"/>`;
const panels=Array.from({length:6},(_,i)=>[222+i%3*160,i<3?318:204]);
const roofShape="M112 151L380 50L650 151Z";

export const Construction={
  icon:svg(digger,"-4 -57 376 225"),
  start(area,complete) {
    const {stage,tools,scene,say,button,drag,wrong,step}=play(area,this);
    const progress=i=>step(i,["🚜","🚛","🏗️","🏠","🌳","🌙"]);
    let paint,roof;
    function dig(){
      progress(0);
      scene(`<g class="dump-truck" transform="translate(14 198) scale(.8)">${dump}</g>
        <g transform="translate(290 163) scale(1.09)">${digger}</g>`);
      say("Расчисти площадку","Построим дом! Нажимай на кучки земли, чтобы экскаватор их убрал.",".dirt");
      let count=0;
      for(let i=0;i<4;i++){
        const pile=button("Земля",svg('<path d="M4 88Q15 36 42 37Q83-29 122 42Q149 46 159 88Z" fill="#ad6435" stroke="#73492d" stroke-width="6"/><path d="M33 59L72 30M94 41l15 24" stroke="#d88f4c" stroke-width="12"/>',"0 0 165 96"),()=>{
          if(stage.classList.contains("scooping"))return;
          stage.classList.add("scooping");
          Audio.railClack();
          const p=pile.getBoundingClientRect(),t=stage.querySelector(".dump-truck").getBoundingClientRect();
          pile.animate([{transform:"translate(0,0)"},{transform:"translateY(-110px) scale(.65)",offset:.45},
            {transform:`translate(${t.left+t.width*.65-p.left-p.width/2}px,${t.top-p.top-p.height/2}px) scale(.45)`}],{duration:760,fill:"forwards"});
          later(()=>{
            stage.classList.remove("scooping");
            pile.remove();
            stage.querySelector(".dump-load").insertAdjacentHTML("beforeend",`<circle cx="${133+count*44}" cy="14" r="30" fill="#a56836"/>`);
            if(++count===4){
              say("Отвези землю","Отвези землю. Нажми на самосвал!",".haul");
              const go=button("Самосвал","←",()=>{
                go.remove();Audio.whoosh();
                stage.querySelector(".dump-truck").classList.add("leaving");
                later(pour,950);
              },131,237,122);
              go.className="haul";
            }
          },770);
        },100+i*170,383,162);
        pile.className="cp-clear dirt";
      }
    }
    function pour(){
      progress(1);
      scene(`<g transform="translate(45 144) scale(1.3)">${mixer}</g>
      <path id="cement" stroke="#90969b" stroke-width="21" fill="none"/>
      <rect x="61" y="347" width="598" height="81" rx="12" fill="#805534"/>`);
      say("Залей фундамент","Залей фундамент. Нажимай на пустые секции.",".pour-cell:enabled");
      let count=0;
      for(let i=0;i<4;i++){
        const slot=button("Фундамент","＋",()=>{
          if(stage.classList.contains("pouring"))return;
          stage.classList.add("pouring");
          const stream=stage.querySelector("#cement");
          stream.setAttribute("d",`M480 277Q483 326 ${144+144*i} 382`);
          Audio.gulp();
          later(()=>{
            stream.removeAttribute("d");stage.classList.remove("pouring");
            slot.textContent="✓";slot.disabled=true;
            if(++count===4)later(()=>palette(false),650);
          },520);
        },144+144*i,387,136);
        slot.className="pour-cell";
      }
    }
    function block(i){
      const [x,y]=panels[i];
      return `<g transform="translate(${x} ${y})"><rect x="-80" y="-57" width="160" height="114" rx="4" fill="${paint}" stroke="#81543c" stroke-width="4"/>
        <path d="M-76-48H76" stroke="white" opacity=".35" stroke-width="7"/></g>`;
    }
    const walls=()=>base+repeat(6,block);
    const house=()=>walls()+`<path d="${roofShape}" fill="${roof}" stroke="#6b3540" stroke-width="8"/><circle cx="380" cy="111" r="20" fill="#ffe68a" stroke="#fff" stroke-width="6"/>`;
    function palette(top){
      progress(top?3:2);
      scene(top?walls():base+crane);
      const prompt=top?"Выбери цвет крыши":"Выбери цвет стен";
      say(prompt,prompt+"!");
      for(const [name,color] of Object.entries(top?{Красная:"#ed594a",Синяя:"#3865a7",Зелёная:"#23876a",Сиреневая:"#a55bd2"}:
        {Жёлтый:"#ffd663",Розовый:"#ffa5ae",Бирюзовый:"#6fd9ca",Оранжевый:"#f7a16b"})){
        const b=button(name,"",()=>{
          if(top){roof=color;decorate(false);}
          else {paint=color;lift();}
          Audio.click();
        });
        b.style.background=color;
      }
    }
    function lift(){
      let index=0,column=1,busy=false;
      scene(base+crane+'<g id="walls"></g><g id="hook"></g>');
      const hook=stage.querySelector("#hook");
      function update(){
        const [x,y]=panels[index];
        const from=222+column*160;
        hook.innerHTML=`<rect x="${x-75}" y="${y-52}" width="150" height="104" fill="#fff8" stroke="#174161" stroke-width="6" stroke-dasharray="10 10"/>
          <g class="cp-cable"><path d="M${from} 38V66" stroke="#284461" stroke-width="8"/>
          <rect x="${from-21}" y="29" width="42" height="26" rx="7" fill="#374b61"/>
          <g transform="translate(${from-x} ${107-y})">${block(index)}</g></g>`;
        say(`Поставь стену · ${index+1}/6`,"",column===index%3?".lower":column<index%3?".east":".west");
      }
      function move(d){
        if(busy)return;
        column=Math.max(0,Math.min(2,column+d));
        Audio.click();update();
      }
      button("Влево","←",()=>move(-1)).className="west";
      const down=button("Опустить","↓",()=>{
        if(busy)return;
        if(column!==index%3){wrong(down);return;}
        busy=true;
        const distance=panels[index][1]-107;
        hook.querySelector(".cp-cable g").animate([{translate:"0 0"},{translate:`0 ${distance}px`}],{duration:690,fill:"forwards"});
        hook.querySelector("path").setAttribute("d",`M${panels[index][0]} 38v${distance}`);
        later(()=>{
          stage.querySelector("#walls").insertAdjacentHTML("beforeend",block(index));
          Audio.railClack();hook.innerHTML="";
          if(++index===6)return later(()=>palette(true),550);
          busy=false;update();
        },700);
      });
      down.className="lower";
      button("Вправо","→",()=>move(1)).className="east";
      update();
      say("Поставь стену · 1/6","Передвигай кран стрелками. Когда деталь над своим местом, нажми вниз!",".west");
    }
    const fitted=()=>panels.map(([x,y],i)=>`<g class="fixture" transform="translate(${x} ${y})">${i===1?door:windowArt}</g>`).join("");
    const trees=()=>tree(74,392,.61)+tree(657,403,.55);
    function decorate(garden){
      progress(garden?4:3);
      scene(house()+(garden?fitted()+`<g class="plant">${tree(74,392,.61)}</g><g class="plant">${tree(657,403,.55)}</g>`:fitted()));
      const targets=[...stage.querySelectorAll(garden?".plant":".fixture")];
      targets.forEach(t=>t.style.opacity=".24");
      const title=garden?"Посади деревья рядом с домом":"Поставь окна и дверь на свои места";
      say(title,title+"!",".cp-tools button:enabled");
      let left=targets.length;
      const pane=button(garden?"Дерево":"Окно",garden?svg(tree(140,292),"0 0 280 310"):svg(windowArt,"-55 -55 110 110"));
      function use(item,slots){
        drag(item,stage,({clientX:x,clientY:y})=>{
          const slot=slots.find(t=>{
            const b=t.getBoundingClientRect();
            return x>=b.left-14&&x<=b.right+14&&y>=b.top-14&&y<=b.bottom+14;
          });
          if(!slot){item.disabled=false;highlight(slots[0]);return;}
          slot.style.opacity=1;
          slots.splice(slots.indexOf(slot),1);
          item.disabled=!slots.length;
          if(!--left)later(()=>garden?evening():decorate(true),600);
        });
      }
      use(pane,targets.filter((_,i)=>garden||i!==1));
      if(!garden)use(button("Дверь",svg(door,"-50 -58 100 116")),[targets[1]]);
    }
    function evening(){
      progress(5);
      scene(house()+fitted()+trees(),true);
      say("Зажги свет","Наступил вечер. Зажги свет во всех окнах!",".lamp");
      panels.forEach(([x,y],i)=>{
        if(i===1)return;
        const light=button("Окно","",()=>{
          light.remove();Audio.chirp();
          stage.querySelectorAll(".fixture")[i].firstElementChild.setAttribute("fill","#ffdb48");
          if(!stage.querySelector(".lamp")){
            progress(6);
            say("Дом готов!");feedback("Какой красивый дом получился!",complete,2000);
          }
        },x,y,104);
        light.className="lamp";
      });
    }
    dig();
  },
};
