import { play, svg, repeat, tree, fireTruck, fireParts } from "./cityPlay.js";
import { Audio } from "../audio.js";
import { feedback, later } from "./forest.js";

const row=(y,...xs)=>xs.map(x=>[x,y]);
const calls=[
  ["Дерево горит!","🐱",2,[
    ...row(123,414,531), ...row(224,355,472,589), [472,329],
  ]],
  ["Вызов в магазин!","🐶",1,[
    ...row(130,364,480,596), ...row(232,364,480,596), ...row(334,364,480,596),
  ]],
  ["Вызов в жилой дом!","🐰",3,[
    ...row(68,364,480,596), ...row(160,364,480,596),
    ...row(252,364,480,596), ...row(344,364,480,596),
  ]],
  ["Вызов на склад!","🐭",2,[
    ...row(124,308,394,480,566,652), ...row(233,308,394,480,566,652),
    ...row(342,308,394,480,566,652),
  ]],
  ["Вызов в ночной парк!","🦉",3,[
    ...row(72,322,414,534,626), ...row(162,278,370,462,554,646),
    ...row(253,316,408,524,616), ...row(344,296,386,476,566,656),
  ]],
];
const hose=svg(`<path d="M92 88Q46 100 59 59" stroke="#2868a8" stroke-width="19" fill="none"/>
  <path d="M17 33L37 12L84 59L62 80Z" fill="#ffb542" stroke="#743528" stroke-width="6"/>
  <path d="M8 28L31 5L49 16L19 49Z" fill="#88daff" stroke="#234864" stroke-width="6"/>`,"0 0 100 100");
const hydrant=svg(`<g stroke="#6b2532" stroke-width="5" fill="#f94133">
 <rect x="8" y="39" width="84" height="24" rx="4"/><path d="M27 89V32a23 23 0 0 1 46 0v57Z"/>
 <path d="M20 31H80M18 90H82" stroke-width="11"/><circle cx="50" cy="54" r="13" fill="#ffce55"/></g>`,"0 0 100 100");
const flame=svg(`
  <g class="fire-body">
    <path d="M17 33Q26 48 13 57C0 95 39 98 50 98C92 98 106 54 74 25Q78 45 64 46Q71 18 42 1Q49 30 29 49Z" fill="#ff5a22" stroke="#cf3517" stroke-width="3"/>
    <path class="fire-core" d="M49 95C18 92 15 64 37 47Q35 65 49 63Q60 49 55 31C94 70 77 94 49 95Z" fill="#ffbf23"/>
    <path d="M48 94Q31 85 48 66Q49 76 60 61Q72 88 48 94" fill="#fff49d"/>
    <circle cx="23" cy="48" r="4" fill="#ffc222"/><circle cx="76" cy="60" r="3" fill="#ff8324"/>
  </g>`,"0 0 100 100");
const coat='<path d="M-46 6L-91 74L-65 89L-41 60V121H42V60L65 89L91 74L46 6Z" fill="#f47730" stroke="#6f392c" stroke-width="6"/><path d="M-36 88H36M-36 48H36" stroke="#fff281" stroke-width="13"/><path d="M0 10V115" stroke="#473a31" stroke-width="6"/>';
const boots='<path d="M-43 0H-7V61H-69Q-70 36-43 34ZM43 0H7V61H69Q70 36 43 34Z" fill="#324563" stroke="#1b2f48" stroke-width="5"/><path d="M-42 12H-8M8 12H42" stroke="#ffda40" stroke-width="11"/>';
const helmet='<path d="M-70 4Q-62-61 0-61Q62-61 70 4L83 11H-83Z" fill="#fa4b32" stroke="#953024" stroke-width="6"/><path d="M0-57V1" stroke="#ffde42" stroke-width="17"/>';
const gloves=(offset=0)=>[1,-1].map(k=>`<g transform="scale(${k} 1) translate(${-offset} 0)" stroke="#213652" stroke-width="5">
  <path d="M66 3L92-12Q117 18 98 27Q81 35 73 18Q57 22 66 3" fill="#435676"/>
  <path d="M69 4L91-8" stroke="#ffe649" stroke-width="8"/></g>`).join("");
const belt='<rect x="-45" y="-10" width="90" height="20" rx="4" fill="#253b56"/><rect x="-11" y="-10" width="22" height="20" rx="3" fill="#ffcc47" stroke="#8c5519" stroke-width="4"/>';
const glasses='<path d="M-50-14Q0-23 50-14L46 10Q25 23 10 12Q0 0-10 12Q-25 23-46 10Z" fill="#73e8ff66" stroke="#183958" stroke-width="7"/><path d="M-39 0L-32-7M30 0L37-7" stroke="white" stroke-width="5"/>';
const uniform=[
  ["Куртка",coat,"-98 0 196 130",234],["Сапоги",boots,"-78 -5 156 72",353],
  ["Каска",helmet,"-90 -65 180 84",145],["Перчатки",gloves(),"-54 -18 108 54",314,gloves(58)],
  ["Пояс",belt,"-50 -15 100 30",337],["Очки",glasses,"-56 -26 112 52",183],
];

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
      for(let i=0;i<6;i++)stage.querySelector(".truck-part-"+i).setAttribute("opacity",".16");
      say("Вызов!","Пожарная команда! Нажми на телефон!");
      button("Ответить","<span>☎️</span>",dress).className="cp-ring";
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
      say("Форма пожарного","Помоги пожарной надеть всю форму. Перетащи вещи на неё!",".cp-tools button:enabled");
      let count=0;
      uniform.forEach(([label,art,box,,preview=art],i)=>{
        const item=button(label,svg(preview,box));
        const target=stage.querySelector("#gear-"+i);
        drag(item,target,()=>{
          target.setAttribute("opacity","1");
          if(++count===uniform.length) later(load,600);
        });
      });
    }
    function equip(indices,next,loading=false){
      let left=indices.length;
      for(const i of indices){
        const {label,art,box}=fireParts[i];
        const part=stage.querySelector(".truck-part-"+i);
        part.setAttribute("opacity",".16");
        const item=button(label,svg(art,box));
        item.dataset.part=i;
        const slots=loading?stage.querySelector("#fire-load"):
          indices.filter(j=>fireParts[j].label===label).map(j=>stage.querySelector(".truck-part-"+j));
        drag(item,slots,(_,slot)=>{
          const fitted=loading?part:slot;
          fitted.dataset.filled="";
          fitted.setAttribute("opacity","1");
          fitted.classList.add("cp-fitted");
          Audio.railClack();
          if(!--left)later(next,800);
        });
      }
    }
    function load(){
      scene(`<g id="fire-load">${motor(102,105,1.85)}</g>`);
      say("Загрузи машину","Перетащи всё снаряжение в машину!",".cp-tools button:enabled");
      equip([0,1,2,3,4,5],road,true);
    }
    function repair(){
      progress();
      scene(`<rect width="720" height="480" fill="#395775"/>
        <rect x="34" y="34" width="652" height="380" rx="16" fill="#a6c5d5"/>
        <path d="M34 70H686" stroke="#80a1b8" stroke-width="8" stroke-dasharray="30 14"/>
        <path d="M0 413H720" stroke="#ffcd53" stroke-width="26"/>
        <path d="M0 413H720" stroke="#203655" stroke-width="26" stroke-dasharray="24 24"/>
        ${motor(102,105,1.85)}`);
      say("Сними 6 деталей","Пора в гараж! Нажми на шесть сломанных деталей.",".cp-broken");
      const indices=[7,8,0,1,5,6];
      let left=indices.length;
      for(const i of indices){
        const {label,box}=fireParts[i];
        const part=stage.querySelector(".truck-part-"+i);
        part.style.filter="grayscale(1)";
        const [x,y,w,h]=box.split(" ").map(Number);
        const b=button("Снять · "+label,"⚡",()=>{
          b.remove();
          Audio.railClack();
          part.style.filter="";
          part.setAttribute("opacity",".16");
          if(!--left){
            say("Установи детали","Поставь новые детали на свои места!",".cp-tools button:enabled");
            equip(indices,road);
          }
        },102+1.85*(x+w/2),105+1.85*(y+h/2),72);
        b.className="cp-broken";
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
      scene(place(call)+motor(12,245,.94),call===4);
      const plug=button("Гидрант",hydrant,null,100,188,102);
      plug.className="cp-clear hydrant";
      const flames=spots.map(([x,y],i)=>{
        const el=button("Огонь",flame,null,x,y,[104,98,90,84,86][call]);
        el.className="cp-clear fire-spot";
        el.style.setProperty("--phase",`${-i*.157}s`);
        el.dataset.heat=3;
        return {el,x,y,level:3};
      });
      const nozzle=button("Шланг",hose);
      say(`${call+1}/5 · Подключи шланг`,"Соедини шланг с красным гидрантом.",".hydrant");
      drag(nozzle,plug,()=>{
        tools.replaceChildren();
        const capacity=27; // Nine full flames, keeping one refill on the harder calls.
        let tank=capacity, remaining=spots.length;
        const gauge=document.createElement("meter");
        gauge.max=capacity;
        gauge.setAttribute("aria-label","Запас воды");
        tools.append(gauge);
        const spray=button("Направить струю",hose);
        const refill=button("Наполнить бак","<span>💧</span><i>👆</i>",()=>plug.onclick());
        refill.className="cp-refill";
        const refresh=()=>{
          refill.hidden=true;
          spray.hidden=false;
          tank=capacity;
          gauge.value=tank;
          say(`${call+1}/5 · ${name}`,"Полей огонёк три раза или держи струю, пока он не погаснет!",".cp-tools button:not([hidden])");
        };
        refresh();
        plug.onclick=()=>{
          if(tank)return;
          Audio.gulp();
          refresh();
          connect();
          gauge.animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0)"}],450);
        };
        stage.insertAdjacentHTML("beforeend",svg(`
          <path fill="none" stroke="#1389db" stroke-width="21"/>
          <path fill="none" stroke="#72e0ff" stroke-width="15"/>
          <path fill="none" stroke="white" stroke-width="5" stroke-dasharray="9 21"/>
          <g fill="#eaffff"><circle r="9"/><circle cx="-16" cy="-13" r="5"/><circle cx="17" cy="-10" r="4"/><circle cx="9" cy="17" r="5"/></g>`));
        const water=stage.lastElementChild;
        water.classList.add("fire-stream");
        const paths=water.querySelectorAll("path");
        const splash=water.querySelector("g");
        function draw(x,y){
          water.classList.add("flowing");
          paths.forEach(p=>p.setAttribute("d",`M232 290Q${(232+x)/2} ${Math.min(y,290)-105} ${x} ${y}`));
          splash.setAttribute("transform",`translate(${x} ${y})`);
        }
        function cool(f){
          if(!tank || !f.level)return;
          f.el.dataset.heat=--f.level;
          gauge.value=--tank;
          Audio.gulp();
          if(!f.level){
            f.el.className="cp-clear fire-steam";
            f.el.disabled=true;
            f.el.innerHTML="<i></i><i></i><i></i>";
            later(()=>f.el.remove(),550);
            remaining--;
          }
          if(!remaining){
            disconnect();
            water.remove();
            plug.remove();
            tools.replaceChildren();
            rescue(animal,floor);
          }else if(!tank){
            disconnect();
            spray.hidden=true;
            refill.hidden=false;
            say("Наполни бак","Вода закончилась! Нажми на мигающую каплю, чтобы наполнить бак!",".cp-refill");
          }
        }
        let disconnect;
        function connect(){
          disconnect=scrub(spray,flames,cool,draw,()=>water.classList.remove("flowing"));
        }
        connect();
      });
    }
    function scrub(spray,spots,hit,draw,hide){
      let pointer=null,contact=null,active=true;
      function stop(){
        pointer=null;
        contact=null;
        hide();
      }
      function apply(spot){
        hit(spot);
        if(!spot.level)contact=null;
      }
      // A quick pass counts once. Holding counts only complete seconds.
      function leave(){
        const old=contact;
        contact=null;
        if(old && !old.ticked)apply(old.spot);
      }
      function enter(spot){
        const current={spot,ticked:false};
        contact=current;
        function tick(){
          if(contact!==current)return;
          current.ticked=true;
          apply(spot);
          if(contact===current)later(tick,1000);
        }
        later(tick,1000);
      }
      function aim(e){
        if(pointer!==e.pointerId)return;
        const rect=stage.getBoundingClientRect();
        const x=(e.clientX-rect.left)*720/rect.width,y=(e.clientY-rect.top)*480/rect.height;
        draw(x,y);
        let nearest=null,distance=58;
        for(const spot of spots){
          if(!spot.level)continue;
          const d=Math.hypot(x-spot.x,y-spot.y)-(contact?.spot===spot?9:0);
          if(d<distance){nearest=spot;distance=d;}
        }
        if(nearest===(contact?.spot??null))return;
        leave();
        if(nearest && active)enter(nearest);
      }
      area.onpointerdown=e=>{
        if(pointer!==null || e.button!==0 || e.target.closest(".hydrant"))return;
        if(!spray.contains(e.target) && !stage.contains(e.target))return;
        pointer=e.pointerId;
        area.setPointerCapture(pointer);
        aim(e);
      };
      area.onpointermove=aim;
      area.onpointerup=e=>{if(pointer===e.pointerId){leave();stop();}};
      area.onpointercancel=area.onlostpointercapture=e=>{if(pointer===e.pointerId)stop();};
      return ()=>{
        active=false;
        stop();
        area.onpointerdown=area.onpointermove=area.onpointerup=area.onpointercancel=area.onlostpointercapture=null;
      };
    }
    function rescue(animal,floor){
      Audio.correct();
      const pet=button("Зверёк",animal,null,495,345-floor*82,101);
      pet.className="cp-pet";
      pet.dataset.floor=floor;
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
            <path d="M10 0H${length}" stroke="#637189" stroke-width="28" stroke-linecap="butt" stroke-dasharray="6 17"/></g></g>`);
          delete pet.dataset.floor;
          const mat=button("Спасательный мат",svg(`
            <ellipse cx="113" cy="67" rx="105" ry="36" fill="#28416e55"/>
            <rect x="7" y="34" width="210" height="57" rx="28" fill="#dc3434" stroke="#812e37" stroke-width="6"/>
            <ellipse cx="112" cy="39" rx="94" ry="26" fill="#9befff" stroke="#fc5940" stroke-width="22"/>
            <ellipse cx="112" cy="39" rx="94" ry="26" fill="none" stroke="#fff9e2" stroke-width="20" stroke-dasharray="34 46"/>
          `,"0 0 224 106"),null,floor===1?366:480,410,224);
          mat.className="cp-mat";
          say("Спаси зверька!","Перетащи зверька на спасательный мат!",".cp-pet");
          drag(pet,mat,()=>{
            pet.remove();
            mat.classList.add("saved");
            mat.insertAdjacentHTML("beforeend",`<span>${animal}</span><i>❤️</i>`);
            Audio.correct();
            later(()=>{
              call++;
              if(call===2 || call===4)repair();
              else if(call<calls.length)road();
              else base();
            },1150);
          });
        });
        if(i===floor)key.className="cp-right";
      }
    }
    function base(){
      progress();
      scene(motor(102,105,1.85));
      say("Вымой машину","Все спасены! Потри каждое пятно три раза или подержи на нём губку.",".cp-tools button");
      const sponge=button("Губка","🧽");
      const dirt=svg(`<g fill="#83452c"><path d="M22 30C4 8 37 2 43 20C54 33 65 0 76 16S66 34 85 39S96 69 75 66C59 63 81 94 58 92S47 70 30 81S4 65 20 57C30 46 2 48 7 36Q10 29 22 30"/>
        <circle cx="87" cy="82" r="6"/><circle cx="10" cy="17" r="5"/><circle cx="50" cy="7" r="4"/></g>
        <path d="M25 35Q29 19 44 31T69 29Q63 43 82 48Q89 59 64 58Q48 62 57 77Q35 55 23 68Q38 49 25 35" fill="#b67242"/>
        <path d="M32 36Q40 37 42 43M57 46L61 43" stroke="#efb875" stroke-width="6"/>`,"0 0 100 100");
      const spots=[...row(169,162,271,380,493),...row(254,207,319,431,555),...row(337,208,310,408,509)].map(([x,y],i)=>{
        const el=button("Грязь",dirt,null,x,y,98);
        el.className="cp-clear wash-mark";
        el.firstChild.style.rotate=i*71+"deg";
        el.dataset.dirt=3;
        return {el,x,y,level:3};
      });
      const foam=button("Губка","🧽",null,0,0,86);
      foam.className="cp-clear cp-foam";
      foam.hidden=true;
      function draw(x,y){
        foam.hidden=false;
        foam.style.left=x/7.2+"%";
        foam.style.top=y/4.8+"%";
      }
      let remaining=spots.length;
      const disconnect=scrub(sponge,spots,spot=>{
        spot.el.dataset.dirt=--spot.level;
        Audio.gulp();
        if(spot.level)return;
        spot.el.className="cp-clear cp-shine";
        spot.el.textContent="✨";
        later(()=>spot.el.remove(),650);
        if(--remaining)return;
        disconnect();
        tools.replaceChildren();
        say("🏅 Все спасены!");
        feedback("Ты спасла всех зверят! Получай медаль!",complete,2000);
      },draw,()=>foam.hidden=true);
    }
    phone();
  },
};
