import { Audio } from "../audio.js";
import { Speech } from "../speech.js";
import { rex, skins, items, shell, valley } from "./rexArt.js";

const prompts = {
  egg: ["Кто в яйце?","Постучи по яйцу десять раз. Кто там спрятался?"],
  color: ["Выбери цвет","Это маленький тираннозавр! Выбери для него цвет."],
  food: ["Покорми малыша","Малыш проголодался! Дай ему пять кусочков мяса."],
  water: ["Дай воды","Теперь напои малыша. Дай ему ведёрко воды."],
  exercise: ["Зарядка","Пора на зарядку! Давай попрыгаем, побегаем и потанцуем!"],
  bed: ["Пора спать","Малыш устал. Нажми на луну, чтобы уложить его спать."],
  night: ["Сладких снов","Спокойной ночи, малыш!"],
  dawn: ["Доброе утро!","Солнышко встало! Пора на прогулку!"],
  trail: ["Собери мясо","Нажимай на мясо, чтобы его собрать. Нажимай на камни, яблоки и лужи, чтобы их перепрыгнуть!"],
  won: ["Собрали все 10!","Ура! Мы собрали десять кусочков мяса!"],
};
const exercises = [
  ["jump","Прыгать","⬆️"],["run","Бегать","👣"],["dance","Танцевать","🎵"],
];
const names = {rock:"Камень", meat:"Мясо", apple:"Яблоко", puddle:"Лужа"};
const skinStyle = ([,light,base,shade,outline])=>
  `--glow:${light};--skin:${base};--shade:${shade};--outline:${outline}`;

export const RexGame = {
  icon: `<span style="display:contents;${skinStyle(skins[0])}">${rex("rex-icon")}</span>`,
  start(area, finish) {
    area.parentElement.classList.add("yard-mode");
    const title=document.createElement("div");
    title.className="yard-title";
    document.getElementById("btn-help").before(title);
    area.innerHTML=`<section class="rex-game" style="${skinStyle(skins[0])}">
      <div class="rex-sun"></div><div class="rex-moon">${items.moon}</div>
      <div class="rex-cloud"></div>${valley}
      <div class="rex-night"></div><div class="rex-stars"></div>
      <div class="rex-count" aria-live="polite"></div>
      <div class="rex-road" hidden></div>
      <div class="rex-spot"><div class="rex-actor">${rex("rex-coat")}</div></div>
      <button class="rex-egg" aria-label="Постучать по яйцу">${shell}</button>
      <div class="rex-controls"></div>
    </section>`;
    const root=area.firstElementChild;
    const find=s=>root.querySelector(".rex-"+s);
    const controls=find("controls"), egg=find("egg"), counter=find("count");
    const spot=find("spot"), actor=find("actor"), road=find("road");
    let stage, hits=0, fed=0, busy=false, frame, steer;
    const timers=new Set(), tried=new Set();
    function later(fn,ms) {
      const t=setTimeout(()=>{ timers.delete(t); fn(); },ms);
      timers.add(t);
    }
    function step(key,html="") {
      stage=root.dataset.step=key;
      title.textContent=prompts[key][0];
      controls.innerHTML=html;
      counter.textContent="";
      Speech.say(prompts[key][1]);
    }
    function bounce() {
      actor.animate([{scale:"1"},{scale:"1.09 .9",offset:.38},{scale:"1"}],350);
    }
    step("egg");
    counter.textContent="0 / 10";
    egg.onclick=()=>{
      if(stage!=="egg" || hits===10) return;
      Audio.peck();
      counter.textContent=++hits+" / 10";
      if(hits<10) {
        egg.querySelectorAll(".rex-crack")[hits-1].style.visibility="visible";
        egg.getAnimations().forEach(a=>a.cancel());
        egg.animate([{rotate:"-6deg"},{rotate:"6deg"},{rotate:"0deg"}],230);
        return;
      }
      egg.disabled=true;
      egg.classList.add("broken");
      const half=egg.cloneNode(true);
      half.classList.add("other");
      half.querySelector("defs").remove();
      egg.after(half);
      spot.classList.add("born");
      Audio.chirp();
      later(()=>{
        egg.remove(); half.remove();
        step("color",skins.map(([name,light,base,dark],i)=>
          `<button data-color="${i}" aria-label="${name}" style="background:radial-gradient(circle at 30% 20%,${light},${base} 51%,${dark})"></button>`).join(""));
      },950);
    };
    function feed(button) {
      if(button.disabled) return;
      button.disabled=true;
      const a=button.getBoundingClientRect(), b=actor.getBoundingClientRect();
      const dx=b.left+b.width*.76-a.left-a.width/2, dy=b.top+b.height*.45-a.top-a.height/2;
      button.animate([{transform:"none"},{transform:`translate(${dx}px,${dy}px) scale(.5) rotate(-35deg)`}],
        {duration:420,fill:"forwards",easing:"ease-in"});
      later(()=>{
        button.style.visibility="hidden";
        Audio.gulp();
        bounce();
        if(stage==="food") {
          counter.textContent=++fed+" / 5";
          if(fed===5) later(()=>step("water",`<button data-food aria-label="Ведро воды">${items.water}</button>`),570);
        } else {
          later(()=>step("exercise",exercises.map(([move,label,symbol])=>
            `<button data-move="${move}"><span>${symbol}</span>${label}</button>`).join("")),570);
        }
      },420);
    }
    controls.onclick=e=>{
      const btn=e.target.closest("button:enabled");
      if(!btn || busy) return;
      if(stage==="color") {
        root.style.cssText=skinStyle(skins[+btn.dataset.color]);
        Audio.correct();
        bounce();
        busy=true;
        later(()=>{
          busy=false;
          step("food",Array.from({length:5},(_,i)=>`<button data-food aria-label="Кусочек мяса ${i+1}">${items.meat}</button>`).join(""));
          counter.textContent="0 / 5";
        },700);
      } else if(stage==="food" || stage==="water") {
        feed(btn);
      } else if(stage==="exercise") {
        busy=true;
        const move=btn.dataset.move;
        tried.add(move);
        btn.classList.add("tried");
        actor.classList.add(move);
        if(move==="dance") Audio.star(); else Audio.whoosh();
        later(()=>{
          actor.classList.remove(move);
          busy=false;
          if(tried.size===3) step("bed",`<button aria-label="Уложить спать">${items.moon}</button>`);
        },1800);
      } else if(stage==="bed") {
        step("night");
        later(()=>{
          step("dawn");
          Audio.chirp();
          later(trail,3100);
        },4800);
      }
    };
    function trail() {
      step("trail");
      actor.classList.add("run");
      road.hidden=false;
      road.innerHTML=[0,1,2].map(i=>`<button data-lane="${i}" aria-label="Дорожка ${i+1}"></button>`).join("");
      const lanes=[...road.children];
      let lane=1, score=0, index=0, target, type, targetLane, x, action, previous;
      const pattern=["meat","rock","meat","apple","meat","puddle","meat","meat"];
      const track=i=>(i+.5)*100/3;
      function change(i) {
        lane=i;
        spot.style.top=(29+track(i)*.67)+"%";
        lanes.forEach((b,j)=>b.classList.toggle("current",j===lane));
      }
      change(1);
      counter.innerHTML=items.meat+"0 / 10";
      function spawn() {
        type=pattern[index++%pattern.length];
        targetLane=type==="meat" ? (lane+1+Math.floor(Math.random()*2))%3 : lane;
        target=document.createElement("button");
        target.className="rex-target";
        target.dataset.item=type;
        target.setAttribute("aria-label",names[type]);
        target.innerHTML=items[type];
        target.style.top=track(targetLane)+"%";
        x=89; action=null;
        target.style.left=x+"%";
        road.append(target);
        // Catch a moving item on contact, before it slides out from under a finger.
        target.onpointerdown=e=>{
          if(e.button===0) take();
        };
        target.onclick=e=>{ if(e.detail===0) take(); };
      }
      function take() {
        if(action || stage!=="trail") return;
        change(targetLane);
        target.disabled=true;
        action={start:x,elapsed:0};
        if(type!=="meat") {
          Audio.whoosh();
          actor.classList.add("leap");
        }
      }
      steer=n=>{
        if(action || stage!=="trail") return;
        change(Math.max(0,Math.min(2,n)));
        if(lane===targetLane && type==="meat") take();
      };
      lanes.forEach((btn,i)=>btn.onclick=()=>steer(i));
      function advance() {
        actor.classList.remove("leap");
        target.remove();
        if(type==="meat" && action) {
          Audio.gulp();
          bounce();
          counter.innerHTML=items.meat+(++score)+" / 10";
          if(score===10) {
            actor.classList.remove("run");
            spot.style.top="";
            road.hidden=true;
            step("won");
            counter.innerHTML=items.meat+"10 / 10";
            Audio.correct();
            later(finish,3300);
            return;
          }
        }
        spawn();
      }
      function tick(now) {
        const dt=Math.min(60,now-(previous||now));
        previous=now;
        if(action) {
          action.elapsed+=dt;
          const meat=type==="meat";
          const u=Math.min(1,action.elapsed/(meat?650:1060));
          // Cross the runner at the top of the jump, even for an early tap.
          x=meat ? action.start+(23-action.start)*u :
            u<.54 ? action.start+(19-action.start)*u/.54 : 19-36*(u-.54)/.46;
          if(u===1) advance();
        } else {
          x-=dt*.019;
          if(x<47 && lane===targetLane && type!=="meat") {
            x=47;
            target.classList.add("waiting");
          }
          if(x< -12) advance();
        }
        target.style.left=x+"%";
        if(stage==="trail") frame=requestAnimationFrame(tick);
      }
      spawn();
      frame=requestAnimationFrame(tick);
    }
    function keys(e) {
      if(stage!=="trail" || !["ArrowUp","ArrowDown"," "].includes(e.key)) return;
      if(e.key===" " && e.target.matches("button:focus-visible")) return;
      e.preventDefault();
      if(e.key===" ") find("target")?.click();
      else steer(+road.querySelector(".current").dataset.lane+(e.key==="ArrowUp"?-1:1));
    }
    document.addEventListener("keydown",keys);
    this.help=()=>{
      Speech.say(prompts[stage][1]);
      const el=stage==="egg"?egg:stage==="trail"?find("target"):controls.querySelector("button:enabled:not(.tried)");
      el?.animate([{scale:1},{scale:1.15},{scale:1}],{duration:570,iterations:2});
    };
    this.destroy=()=>{
      timers.forEach(t=>clearTimeout(t));
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown",keys);
      area.parentElement.classList.remove("yard-mode");
      root.remove();
      title.remove();
      this.help=this.destroy=null;
    };
  },
};
