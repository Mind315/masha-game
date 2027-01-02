import { play, svg, repeat, wheel, tree } from "./cityPlay.js";
import { drive } from "./fireRoad.js";
import { shuffle } from "./forestObjects.js";
import { Audio } from "../audio.js";
import { feedback, later } from "./forest.js";

const van=`<g stroke="#223b55" stroke-width="5">
  <path d="M10 128V32Q10 19 24 19H169Q181 19 182 38H228L264 83L278 95V128Z" fill="#fafdfa"/>
  <path d="M189 49H222L246 81H189Z" fill="#75ceee"/>
  <path d="M14 101H273" stroke="#f45a53" stroke-width="15"/>
  <path d="M179 37V126M199 87H211"/>
  <rect x="30" y="35" width="72" height="48" rx="9" fill="#6fcde2"/>
  <path d="M41 60H55L63 47L73 71L81 60H93" fill="none" stroke="white"/>
  <path d="M125 59H158M141 42V76" stroke="#297ac9" stroke-width="15"/>
  <rect class="cp-beacon" x="195" y="15" width="30" height="21" rx="7" fill="#398bff"/>
  <path d="M257 111H275" stroke="#ffda59" stroke-width="10"/>
  ${wheel(57,128)}${wheel(224,128)}</g>`;
const animals=["🐱","🐶","🐰","🐼","🦔"];
const calls=["Котёнок испачкался!","Щенок поцарапал лапку!","Зайчонок замёрз!","Панда ждёт осмотра!","Ёжик запутался в листьях!"];
const titles=["Вымой котёнка","Наклей пластыри","Согрей зайчонка","Послушай сердечко","Помоги ёжику"];
const voices=["Помой котёнка! Перетащи губку на каждое пятнышко.","Подбери пластырь с такой же картинкой и перетащи его на лапку.","Собери для зайчонка тёплое одеяло. Подбери заплатки по цвету!","Послушай сердечко панды! Нажимай на сердечки по очереди.","Сними все листочки и веточки с ёжика!"];
const colors=["#e95e6a","#497cd9","#33a577","#fac346"];
const faceParts=[
  '<path d="M-86-45L-91-128L-16-85M86-45L91-128L16-85" fill="#ff9942"/><path d="M-75-73L-78-106L-46-83M75-73L78-106L46-83" fill="#ffacaa" stroke="none"/>',
  '<path d="M-64-77Q-115-94-124-6T-63 2M64-77Q115-94 124-6T63 2" fill="#844c35"/>',
  '<g fill="#fff5ec"><ellipse cx="-40" cy="-107" rx="34" ry="76"/><ellipse cx="40" cy="-107" rx="34" ry="76"/></g><g fill="#ffb5bb" stroke="none"><ellipse cx="-40" cy="-115" rx="16" ry="48"/><ellipse cx="40" cy="-115" rx="16" ry="48"/></g>',
  '<g fill="#293249"><circle cx="-71" cy="-70" r="37"/><circle cx="71" cy="-70" r="37"/></g>',
  '<path d="M-86 89L-135 47L-111 34L-146-13L-117-25L-133-79L-99-75L-85-123L-50-102L-17-145L14-110L58-135L71-98L116-104L110-56L145-41L117-7L140 31L98 59L99 100Z" fill="#91543a"/>'
];
function pet(i){
  const fur=["#ffa552","#e5ae79","#fff6ef","#fffcf4","#ffdaaa"][i];
  return `<g stroke="#483743" stroke-width="6" fill="${fur}">
    ${faceParts[i]}<ellipse cy="97" rx="96" ry="87"/><ellipse cy="110" rx="64" ry="62" fill="#fff3dc" stroke="none"/>
    <ellipse rx="101" ry="85"/>
    ${i===3?'<g fill="#344059"><circle cx="-42" r="30"/><circle cx="42" r="30"/></g>':""}
    ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
      <ellipse cx="41" cy="-6" rx="11" ry="15" fill="#262b42"/><circle cx="38" cy="-11" r="5" stroke="none" fill="white"/>
      <ellipse cx="66" cy="21" rx="17" ry="9" stroke="none" fill="#fb9082"/>
      <ellipse cx="85" cy="149" rx="45" ry="40"/>
      <path d="M0 25Q9 47 28 31" fill="none"/></g>`).join("")}
    <path d="M-11 13Q0 5 11 13L0 25Z" fill="#573e44"/>
  </g>`;
}
const portrait=i=>svg(pet(i),"-160 -188 320 390");
const hospital=`<rect x="55" y="42" width="610" height="382" rx="26" fill="#fff2d6" stroke="#4f7695" stroke-width="9"/>
  <rect x="32" y="22" width="656" height="74" rx="20" fill="#3ba5bd"/>
  <path d="M340 59H380M360 39V79" stroke="white" stroke-width="15"/>`;
const beds=[[170,181],[360,181],[550,181],[245,342],[475,342]];

export const Ambulance={
  icon:svg(van,"0 0 290 160"),
  start(area,complete){
    const game=play(area,this);
    const {scene,stage,button,drag,say,step}=game;
    const destroy=this.destroy;
    this.destroy=()=>{Audio.stopSiren();destroy();};
    let call=0;
    step(call,animals);
    scene(hospital+`<g transform="translate(85 134) scale(1.9)">${van}</g>`);
    say("Скорая помощь","Скорая помощь для зверят! Нажми на телефон.");
    button("Ответить","<span>☎️</span>",prepare).className="cp-ring";

    function prepare(){
      scene(`<rect x="240" y="44" width="240" height="145" rx="35" fill="none" stroke="#20455c" stroke-width="32"/>
        <rect x="42" y="117" width="636" height="291" rx="45" fill="#29a5ae" stroke="#175370" stroke-width="12"/>
        <path d="M51 193H670" stroke="#177d92" stroke-width="15"/>
        <rect x="301" y="148" width="118" height="85" rx="12" fill="white"/><path d="M340 190H380M360 170V210" stroke="#357ccc" stroke-width="16"/>`);
      say("Собери чемоданчик","Собери чемоданчик. Перетащи предметы по образцу!",".cp-tools button:enabled");
      const items=["🧽","🩹","🧣","🩺","🧤"];
      let left=items.length;
      for(const i of shuffle([0,1,2,3,4])){
        const slot=button(items[i],items[i],null,117+121*i,308,105);
        slot.className="aid-slot";
        const b=button(items[i],items[i]);
        drag(b,slot,()=>{
          slot.classList.add("fitted");
          Audio.chirp();
          if(!--left)later(dispatch,700);
        });
      }
    }
    function dispatch(){
      step(call,animals);
      drive(call,calls[call],game,care,true);
    }
    function care(){
      Audio.stopSiren();
      scene(`<rect width="720" height="480" fill="${["#a9dceb","#ffe1aa","#c6e8fe","#a2ddce","#b3d682"][call]}"/>
        ${repeat(15,j=>`<circle cx="${j*151%720}" cy="${j*97%440}" r="16" fill="#ffffff49"/>`)}
        <rect x="50" y="364" width="620" height="87" rx="40" fill="#fff0cb" stroke="#d19b66" stroke-width="9"/>
        <g transform="translate(360 202) scale(1.07)">${pet(call)}</g>`);
      say(titles[call],voices[call],call===3?".pulse-now":call===4?".burr":".cp-tools button:enabled");
      let left=[5,2,4,5,7][call];
      function solved(b){
        b.className="aid-done";
        b.innerHTML="✨";
        b.disabled=true;
        Audio.chirp();
        later(()=>b.remove(),450);
        if(!--left){Audio.correct();later(board,900);}
      }
      if(call===0){
        const spots=[[272,172],[445,205],[350,309],[256,372],[461,368]].map(([x,y])=>{
          const mark=button("Пятно","",null,x,y,83);
          mark.className="aid-dirt";
          return mark;
        });
        const sponge=button("Губка","🧽");
        drag(sponge,spots,(_,mark)=>{
          mark.dataset.filled="";
          solved(mark);
          sponge.disabled=!left;
        });
      }else if(call===1||call===2){
        const blanket=call===2;
        if(blanket)stage.querySelector("svg").insertAdjacentHTML("beforeend",'<rect x="107" y="291" width="506" height="146" rx="30" fill="#27779d" stroke="#fff4dd" stroke-width="9"/>');
        for(const i of shuffle(Array.from({length:left},(_,j)=>j))){
          const pattern=["⭐","🌸","🌙","☀️"][i];
          const target=button(pattern,pattern,null,blanket?179+i*120:267+186*i,362,99);
          const source=button(pattern,pattern);
          source.style.background=target.style.background=colors[i];
          target.className="aid-slot";
          drag(source,target,()=>{
            target.classList.add("fitted");
            Audio.chirp();
            if(!--left)later(board,900);
          });
        }
      }else if(call===3){
        const beats=shuffle([[220,285],[500,290],[361,338],[180,132],[543,140]]);
        const beat=()=>{
          const [x,y]=beats.pop();
          const heart=button("Сердечко","💗",()=>{
            solved(heart);
            if(left)later(beat,390);
          },x,y,116);
          heart.className="pulse-now";
        };
        beat();
      }else{
        [[248,126],[340,80],[455,108],[211,226],[500,245],[300,324],[418,351]].forEach(([x,y],i)=>{
          const b=button("Листочек",["🍂","🌿","🍁"][i%3],()=>solved(b),x,y,98);
          b.className="cp-clear burr";
        });
      }
    }
    function board(){
      scene(tree(610,361,.86)+`<g class="aid-van" transform="translate(18 158) scale(1.45)">${van}</g>`,call===4);
      say("В машину!","Перенеси зверька в машину!",".passenger");
      const b=button("Зверёк",portrait(call),null,558,321,183);
      b.className="cp-clear passenger";
      const target=stage.querySelector(".aid-van");
      drag(b,target,()=>{
        b.remove();
        target.insertAdjacentHTML("beforeend",`<g transform="translate(66 54) scale(.15)">${pet(call)}</g>`);
        target.classList.add("aid-drive");
        Audio.whoosh();
        later(()=>{if(++call===animals.length)rooms();else dispatch();},1300);
      });
    }
    function rooms(){
      step(call,animals);
      scene(hospital);
      say("В палаты","Проводи каждого зверька в комнату с его портретом!",".cp-tools button:enabled");
      let left=animals.length;
      for(const i of shuffle([0,1,2,3,4])){
        const room=button(animals[i],portrait(i),null,...beds[i],143);
        room.className="aid-slot";
        const patient=button(animals[i],portrait(i));
        drag(patient,room,()=>{
          room.classList.add("fitted");
          Audio.correct();
          if(!--left)feedback("Все зверята снова улыбаются! Молодец!",complete,1800);
        });
      }
    }
  }
};
