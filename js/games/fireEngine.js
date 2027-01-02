import { play, svg, repeat, tree, fireTruck } from "./cityPlay.js";
import { Audio } from "../audio.js";
import { feedback, later, highlight } from "./forest.js";

const calls=[
  ["Дерево горит!","🐱",2,[[395,234],[552,260]]],
  ["Вызов в магазин!","🐶",1,[[365,198],[480,198],[592,198]]],
  ["Вызов в жилой дом!","🐰",3,[[368,177],[590,185],[387,292],[560,305]]],
  ["Вызов на склад!","🐭",2,[[345,225],[467,180],[584,209],[434,312],[588,322]]],
  ["Вызов в ночной парк!","🦉",3,[[333,221],[480,204],[617,185],[362,327],[510,320],[634,300]]],
];
const hose=svg(`<path d="M92 88Q46 100 59 59" stroke="#2868a8" stroke-width="19" fill="none"/>
  <path d="M17 33L37 12L84 59L62 80Z" fill="#ffb542" stroke="#743528" stroke-width="6"/>
  <path d="M8 28L31 5L49 16L19 49Z" fill="#88daff" stroke="#234864" stroke-width="6"/>`,"0 0 100 100");
const hydrant=svg(`<g stroke="#6b2532" stroke-width="5" fill="#f94133">
 <rect x="8" y="39" width="84" height="24" rx="4"/><path d="M27 89V32a23 23 0 0 1 46 0v57Z"/>
 <path d="M20 31H80M18 90H82" stroke-width="11"/><circle cx="50" cy="54" r="13" fill="#ffce55"/></g>`,"0 0 100 100");
const ladder=svg(`<path d="M25 92V8M75 92V8M25 22H75M25 50H75M25 78H75" stroke="#a36227" stroke-width="10"/>`,"0 0 100 100");
const flame=svg(`<path d="M18 44Q14 59 6 55Q2 99 50 98C105 96 101 40 77 25Q79 43 66 44Q70 12 41 1Q47 27 18 44Z" fill="#ff5831" stroke="#c93b18" stroke-width="3"/><path d="M48 94Q9 84 39 52Q40 67 50 63L59 36Q95 91 48 94" fill="#ffde47"/>`,"0 0 100 100");
const coat='<path d="M-46 6L-91 74L-65 89L-41 60V121H42V60L65 89L91 74L46 6Z" fill="#f47730" stroke="#6f392c" stroke-width="6"/><path d="M-36 88H36M-36 48H36" stroke="#fff281" stroke-width="13"/><path d="M0 10V115" stroke="#473a31" stroke-width="6"/>';
const boots='<path d="M-43 0H-7V61H-69Q-70 36-43 34ZM43 0H7V61H69Q70 36 43 34Z" fill="#324563" stroke="#1b2f48" stroke-width="5"/><path d="M-42 12H-8M8 12H42" stroke="#ffda40" stroke-width="11"/>';
const helmet='<path d="M-70 4Q-62-61 0-61Q62-61 70 4L83 11H-83Z" fill="#fa4b32" stroke="#953024" stroke-width="6"/><path d="M0-57V1" stroke="#ffde42" stroke-width="17"/>';
const uniform=[["Куртка",coat,105,234],["Сапоги",boots,75,353],["Каска",helmet,124,145]];

function place(i) {
  if(i===0) return tree(472,383,1.3);
  if(i===4) return tree(360,382,1.05)+tree(571,382,1.28);
  return `<g stroke="#814939" stroke-width="6">
    <rect x="292" y="${i===2?47:136}" width="376" height="${i===2?343:254}" rx="7" fill="${["","#ffdc87","#ffb691","#92afbb"][i]}"/>
    ${repeat(i===2?3:2,r=>repeat(3,c=>`<rect x="${326+116*c}" y="${278-98*r}" width="74" height="78" rx="6" fill="#69adcd" stroke="#fff5ce" stroke-width="9"/>`))}
    ${i===1?repeat(8,j=>`<rect x="${282+j*49}" y="128" width="49" height="59" rx="10" stroke="none" fill="${j%2?"#fff6d8":"#e34f48"}"/>`):
      `<path d="M274 ${i===2?45:135}h410" stroke="#344f71" stroke-width="24"/>`}
    ${i===3?'<path d="M313 387V229H647V387" fill="#536782"/><path d="M318 264H639M318 302H639M318 340H639" stroke="#849bb3" stroke-width="22"/>':""}
  </g>`;
}

export const FireEngine={
  icon:svg(fireTruck,"0 0 285 165"),
  start(area,complete) {
    const {scene,stage,tools,say,button,drag,wrong,step}=play(area,this);
    let call=0;
    const progress=()=>step(call,calls.map(c=>c[1]));
    progress();
    const motor=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${fireTruck}</g>`;
    function phone() {
      scene(motor(104,118,1.85));
      say("Вызов!","Пожарная команда! Нажми на телефон!");
      button("Ответить","☎️",dress);
      Audio.siren();
    }
    function dress(){
      scene(`<g transform="translate(360 0)">
        <path d="M-25 300V397M25 300V397" stroke="#244676" stroke-width="45"/>
        <path d="M-37 241L-82 312M37 241L82 312" stroke="#ffbc93" stroke-width="33"/>
        <rect x="-46" y="232" width="92" height="119" rx="23" fill="#4886bc"/>
        <circle cy="174" r="73" fill="#603d31"/><circle cy="185" r="57" fill="#ffc899"/>
        <path d="M-21 180v5m42-5v5" stroke="#312d37" stroke-width="11"/>
        <path d="M-13 207q13 13 26 0" fill="none" stroke="#ae4e40" stroke-width="6"/>
        ${uniform.map(([,art,,y],i)=>`<g id="gear-${i}" opacity=".21" transform="translate(0 ${y})">${art}</g>`).join("")}</g>`);
      say("Форма пожарного","Помоги пожарной надеть куртку, сапоги и каску.",".cp-tools button:enabled");
      let count=0;
      uniform.forEach(([label,art,,y],i)=>{
        const item=button(label,svg(art,["-98 0 196 130","-78 -5 156 72","-90 -65 180 84"][i]));
        const target=stage.querySelector("#gear-"+i);
        drag(item,target,()=>{
          target.setAttribute("opacity","1");
          if(++count===3) later(load,600);
        });
      });
    }
    function load(){
      scene(`<g id="fire-load">${motor(102,105,1.85)}</g>`);
      say("Загрузи машину","Перетащи всё снаряжение в машину!",".cp-tools button:enabled");
      let count=0;
      for(const [name,img] of [["Шланг",hose],["Лестница",ladder],["Огнетушитель","🧯"]]){
        const b=button(name,img);
        drag(b,stage.querySelector("#fire-load"),()=>{
          if(++count===3)later(road,460);
        });
      }
    }
    function road(){
      progress();
      const night=call===4;
      scene(`<rect width="720" height="480" fill="${night?"#225867":"#8ecf69"}"/>
        <path d="M0 247H720M360 0V480" stroke="#d7d4be" stroke-width="176" stroke-linecap="butt"/>
        <path d="M0 247H720M360 0V480" stroke="#68778e" stroke-width="153" stroke-linecap="butt"/>
        <path d="M0 247H720M360 0V480" stroke="#fffae1" stroke-width="6" stroke-dasharray="30 25"/>
        ${tree(100,150,.49)}${tree(615,148,.48)}${tree(179,465,.44)}${tree(558,465,.43)}
        <g class="cp-driving"><g transform="translate(360 395)" stroke="#16324c" stroke-width="4">
          <rect x="-45" y="-75" width="90" height="150" rx="14" fill="#e74136"/>
          <rect x="-39" y="-56" width="78" height="19" rx="5" fill="#95deff"/>
          <path d="M-43-24H43" stroke="white" stroke-width="9"/>
          <path class="cp-beacon" d="M-28-30h56v13h-56Z" fill="#249beb"/>
          <rect x="-18" y="-6" width="36" height="75" fill="#f3f6ff"/>
          ${repeat(5,i=>`<path d="M-18 ${3+i*14}h36"/>`)}
          <path d="M-28-71h10m36 0h10" stroke="#fffca9" stroke-width="8"/>
        </g></g>`,night);
      const dirs=["←","↑","→"];
      let turns=0,needed;
      function turn(){
        needed=Math.floor(Math.random()*3);
        stage.querySelector(".cp-arrow")?.remove();
        const arrow=button("Поворот",dirs[needed],null,360,114,118);
        arrow.className="cp-arrow";
        arrow.disabled=true;
        say(`${call+1}/5 · ${calls[call][0]}`,turns?"":calls[call][0],".cp-right");
        tools.replaceChildren();
        dirs.forEach((dir,i)=>{
          const b=button(dir,dir,()=>{
            if(i!==needed)return wrong(b);
            tools.inert=true;
            Audio.whoosh();
            const car=stage.querySelector(".cp-driving");
            const angle=(i-1)*90;
            car.animate([{transform:"translateY(0) rotate(0deg)"},{transform:"translateY(-148px) rotate(0deg)",offset:.34},
              {transform:`translateY(-148px) rotate(${angle}deg)`,offset:.55},
              {transform:`translate(${(i-1)*490}px,${i===1?-500:-148}px) rotate(${angle}deg)`}],{duration:900,fill:"forwards"});
            later(()=>{
              tools.inert=false;
              if(++turns<1+Math.floor(call/2)){
                car.getAnimations().forEach(a=>a.cancel());
                turn();
              }else fire();
            },920);
          });
          if(i===needed)b.className="cp-right";
        });
      }
      say("Включи сирену","Включи сирену и выбери дорогу по стрелке!");
      button("Сирена","🚨",()=>{Audio.siren();turn();});
    }
    function fire(){
      const [name,animal,floor,spots]=calls[call];
      scene(place(call)+motor(12,245,.94)+
        '<path id="water" fill="none" stroke="#54ceff" stroke-width="20"/><path id="foam" fill="none" stroke="white" stroke-width="6" stroke-dasharray="8 16"/>',call===4);
      const plug=button("Гидрант",hydrant,null,100,188,102);
      plug.className="cp-clear hydrant";
      const flames=spots.map(([x,y])=>{
        const f=button("Огонь",flame,null,x,y,106);
        f.className="cp-clear fire-spot";
        return f;
      });
      const nozzle=button("Шланг",hose);
      say(`${call+1}/5 · Подключи шланг`,"Соедини шланг с красным гидрантом.",".hydrant");
      drag(nozzle,plug,()=>{
        tools.replaceChildren();
        let tank=3;
        const gauge=document.createElement("span");
        tools.append(gauge);
        const spray=button("Направить струю",hose);
        const refresh=()=>{
          gauge.textContent="💧".repeat(tank)||"∅";
          spray.disabled=!tank;
          say(`${call+1}/5 · ${name}`,"Зажми шланг и направь воду на огонь!",".cp-tools button");
        };
        refresh();
        plug.onclick=()=>{if(!tank){tank=3;Audio.gulp();refresh();}};
        const paths=stage.querySelectorAll("#water,#foam");
        let pointer,last=null;
        const stop=()=>{pointer=null;last=null;paths.forEach(p=>p.removeAttribute("d"));};
        function aim(e){
          if(e.pointerId!==pointer || !tank)return;
          const rect=stage.getBoundingClientRect();
          const x=(e.clientX-rect.left)*720/rect.width,y=(e.clientY-rect.top)*480/rect.height;
          paths.forEach(p=>p.setAttribute("d",`M232 290Q${(232+x)/2} ${Math.min(y,290)-105} ${x} ${y}`));
          const f=flames.find((el,i)=>el.isConnected&&Math.hypot(x-spots[i][0],y-spots[i][1])<74);
          if(f && last!==f && !f.classList.contains("shrinking")){
            last=f;
            f.classList.add("shrinking");
            later(()=>{
              if(!f.isConnected)return;
              if(!tank){f.classList.remove("shrinking");return;}
              f.remove();Audio.gulp();last=null;
              gauge.textContent="💧".repeat(--tank);
              if(!stage.querySelector(".fire-spot")){
                stop();plug.remove();tools.replaceChildren();
                rescue(animal,floor);
              }else if(!tank){
                stop();spray.disabled=true;gauge.textContent="∅";
                say("Наполни бак","Вода закончилась! Нажми на гидрант.",".hydrant");
                highlight(plug);
              }
            },240);
          }else if(!f) last=null;
        }
        area.onpointerdown=e=>{
          if(!tank||pointer!=null||(!spray.contains(e.target)&&!stage.contains(e.target))||plug.contains(e.target))return;
          pointer=e.pointerId;area.setPointerCapture(pointer);aim(e);
        };
        area.onpointermove=aim;
        area.onpointerup=area.onpointercancel=e=>{if(pointer===e.pointerId)stop();};
      });
    }
    function rescue(animal,floor){
      area.onpointerdown=area.onpointermove=area.onpointerup=area.onpointercancel=null;
      Audio.correct();
      const pet=button("Зверёк",animal,null,495,345-floor*82,101);
      pet.className="cp-pet";
      say(`Подними лестницу · ${floor}`,"Подними лестницу. Нажми на нужную цифру!",".cp-right");
      for(let i=1;i<=3;i++){
        const key=button("Этаж "+i,String(i),()=>{
          if(i!==floor)return wrong(key);
          tools.replaceChildren();
          const line=stage.querySelector("svg");
          const angle=Math.atan2(345-floor*82-270,335);
          const length=Math.hypot(335,345-floor*82-270);
          line.insertAdjacentHTML("beforeend",`<g transform="translate(160 270) rotate(${angle*180/Math.PI})">
            <g class="cp-extend"><rect y="-16" width="${length}" height="32" fill="#fff5db" stroke="#46516b" stroke-width="6"/>
            <path d="M10 0H${length}" stroke="#637189" stroke-width="28" stroke-dasharray="6 17"/></g></g>`);
          const mat=button("Спасательный мат","⬇",null,430,409,110);
          mat.className="cp-mat";
          say("Спаси зверька!","Перетащи зверька на спасательный мат!",".cp-pet");
          drag(pet,mat,()=>{
            pet.remove();mat.textContent=animal;Audio.correct();
            later(()=>++call<calls.length?road():base(),1050);
          });
        });
        if(i===floor)key.className="cp-right";
      }
    }
    function base(){
      progress();
      scene(motor(102,105,1.85));
      say("Вымой машину","Все спасены! Помой пожарную машину губкой.",".cp-tools button");
      const sponge=button("Губка","🧽");
      let stains=0;
      for(const [x,y] of [[189,230],[308,269],[427,221],[515,295]]){
        const mud=button("Грязь","",null,x,y,103);
        mud.className="cp-stain";

        mud.onclick=()=>clean(mud);
      }
      function clean(mud){
        mud.remove();Audio.gulp();
        if(++stains<4)return;
        area.onpointerdown=area.onpointermove=area.onpointerup=area.onpointercancel=null;
        tools.replaceChildren();
        say("Почини колёса","Нажми на сломанные колёса, чтобы их починить!",".cp-wheel");
        for(const x of [207,509]){
          const b=button("Колесо","🔧",()=>{b.remove();Audio.railClack();
            if(!stage.querySelector(".cp-wheel")){
              say("🏅 Все спасены!");
              feedback("Ты спасла всех зверят! Получай медаль!",complete,2000);
            }
          },x,342,105);
          b.className="cp-wheel";
        }
      }
      sponge.onpointerdown=e=>{
        sponge.setPointerCapture(e.pointerId);
        const ghost=document.createElement("div");
        ghost.className="cp-ghost";
        ghost.textContent="🧽";
        area.append(ghost);
        const rect=area.getBoundingClientRect();
        sponge.onlostpointercapture=()=>ghost.remove();
        sponge.onpointermove=move=>{
          if(!sponge.hasPointerCapture(move.pointerId))return;
          ghost.style.left=move.clientX-rect.left+"px";
          ghost.style.top=move.clientY-rect.top+"px";
          const mark=document.elementFromPoint(move.clientX,move.clientY)?.closest(".cp-stain");
          if(mark){clean(mark);if(stains===4)ghost.remove();}
        };
      };
    }
    phone();
  },
};
