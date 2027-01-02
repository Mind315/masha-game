import { Audio } from "../audio.js";
import { Speech } from "../speech.js";
import { rex, skins, items, shell, valley } from "./rexArt.js";
import { plesio, lagoon, seaItems } from "./plesioArt.js";
import { climb } from "./rexPeaks.js";
import { ptero, skyItems, skyline } from "./pteroArt.js";
import { quests } from "./dinoQuest.js";
import { navigate } from "./navigate.js";

const basePrompts = {
  egg: ["Кто в яйце?","Постучи по яйцу десять раз. Кто там спрятался?"],
  color: ["Выбери цвет","Это маленький тираннозавр! Выбери для него цвет."],
  food: ["Покорми малыша","Малыш проголодался! Дай ему пять кусочков мяса."],
  water: ["Дай воды","Теперь напои малыша. Дай ему ведёрко воды."],
  exercise: ["Зарядка","Пора на зарядку! Давай попрыгаем, побегаем и потанцуем!"],
  bed: ["Пора спать","Малыш устал. Нажми на луну, чтобы уложить его спать."],
  night: ["Сладких снов","Спокойной ночи, малыш!"],
  dawn: ["Доброе утро!","Солнышко встало! Пора на прогулку!"],
  trail: ["Собери мясо","Нажимай на мясо, чтобы его собрать. Нажимай на камни, яблоки и лужи, чтобы их перепрыгнуть!"],
  second: ["Собери мясо","Второй уровень! Собери двадцать кусочков мяса."],
  third: ["Собери мясо","Третий уровень! Собери тридцать кусочков мяса."],
};
const landExercises = [
  ["jump","Прыгать","🦘"],["run","Бегать","👣"],["dance","Танцевать","🎵"],
];
const levels = [
  {key:"trail", lanes:3, goal:10},
  {key:"second", lanes:4, goal:20},
  {key:"third", lanes:5, goal:30},
];
const names = {rock:"Камень", meat:"Мясо", apple:"Яблоко", puddle:"Лужа",
  star:"Звезда",storm:"Грозовая туча",balloon:"Воздушный шар",kite:"Воздушный змей",wind:"Ветер",
  stump:"Пень", cactus:"Кактус", crab:"Краб", urchin:"Морской ёж",
  fish:"Рыбка", log:"Бревно", jelly:"Медуза", weed:"Водоросли"};
const skinStyle = ([,light,base,shade,outline])=>
  `--glow:${light};--skin:${base};--shade:${shade};--outline:${outline}`;

export const RexGame = babyGame({
  id:"rex", draw:rex, landscape:valley, food:"meat", sprites:items,
  prompts:basePrompts, exercises:landExercises, skin:0,
  pattern:["meat","rock","meat","apple","meat","puddle","meat","meat"],
  extra:["cactus","stump"],
});

export const PlesioGame = babyGame({
  id:"plesio", draw:plesio, landscape:lagoon, food:"fish", sprites:{...items,...seaItems},
  skin:1,
  pattern:["fish","rock","fish","log","fish","jelly","fish","weed","fish"],
  extra:["crab","urchin"],
  exercises:[["dive","Нырять","🌊"],["swim","Плыть","🫧"],["dance","Танцевать","🎵"]],
  prompts:{
    ...basePrompts,
    color:["Выбери цвет","Это маленький плезиозавр! Какого он будет цвета?"],
    food:["Покорми малыша","Малыш хочет кушать. Дай ему пять рыбок!"],
    exercise:["Зарядка","Давай нырять, плавать и танцевать!"],
    dawn:["Доброе утро!","Солнышко встало! Поплыли за рыбками!"],
    trail:["Поймай 10 рыбок","Нажми на рыбку, чтобы её поймать. Нажми на препятствие, чтобы его обойти!"],
    second:["Поймай 20 рыбок","Второй уровень! Поймай двадцать рыбок."],
    third:["Поймай 30 рыбок","Третий уровень! Поймай тридцать рыбок."],
  },
});

export const PteroGame = babyGame({
  id:"ptero", draw:ptero, landscape:skyline, food:"star",sprites:skyItems, skin:2,
  pattern:["star","storm","star","balloon","star","star"],
  extra:["kite","wind"],
  exercises:[["fly","Лететь","☁️"],["spin","Кружиться","🌀"],["dance","Танцевать","🎵"]],
  prompts:{
    ...basePrompts,
    color:["Выбери цвет","Это птеродактиль! Выбери цвет его крыльев."],
    food:["Покорми малыша","Малыш хочет кушать. Дай ему пять рыбок!"],
    exercise:["Зарядка","Расправь крылья! Давай полетаем, покружимся и потанцуем!"],
    dawn:["Доброе утро!","Доброе утро! Взлетаем!"],
    trail:["Собери звёзды","Собирай звёздочки! Нажимай на тучки и воздушные шары, чтобы их облететь."],
    second:["Собери звёзды","Второй уровень! Собери двадцать звёздочек."],
    third:["Собери звёзды","Третий уровень! Собери тридцать звёздочек."],
  },
});

function babyGame({id,draw,landscape,food,sprites,prompts,exercises,pattern,extra,skin}) {
  const canDodge=id!=="rex";
  const meal=id==="rex"?"meat":"fish";
  const mealIcon=id==="rex"?items.meat:seaItems.fish;
  const initial=skinStyle(skins[skin]);
  return {
  icon: `<span style="display:contents;${initial}">${draw(id+"-icon")}</span>`,
  start(area, finish) {
    area.parentElement.classList.add("yard-mode");
    const title=document.createElement("div");
    title.className="yard-title";
    document.getElementById("btn-help").before(title);
    area.innerHTML=`<section class="rex-game ${id}-world" style="${initial}">
      <div class="rex-sun"></div><div class="rex-moon">${items.moon}</div>
      <div class="rex-cloud"></div>${landscape}
      <div class="rex-night"></div><div class="rex-stars"></div>
      <div class="rex-count" aria-live="polite"></div>
      <div class="rex-road" hidden></div>
      <div class="rex-spot"><div class="rex-actor">${draw(id+"-coat")}</div></div>
      <button class="rex-egg" aria-label="Постучать по яйцу">${shell}</button>
      <div class="rex-controls"></div>
    </section>`;
    const root=area.firstElementChild;
    const find=s=>root.querySelector(".rex-"+s);
    const controls=find("controls"), egg=find("egg"), counter=find("count");
    const spot=find("spot"), actor=find("actor"), road=find("road");
    let stage, hits=0, fed=0, busy=false, frame;
    const timers=new Set(), tried=new Set();
    function later(fn,ms) {
      const t=setTimeout(()=>{ timers.delete(t); fn(); },ms);
      timers.add(t);
    }
    function step(key,html="",state=key) {
      stage=root.dataset.step=state;
      title.textContent=prompts[key][0];
      controls.innerHTML=html;
      counter.textContent="";
      Speech.say(prompts[key][1]);
    }
    function bounce() {
      actor.animate([{scale:"1"},{scale:"1.09 .9",offset:.38},{scale:"1"}],350);
    }
    const quest=quests(root,id,title,later);
    let mountains, shortcut=0;
    function startMountains() {
      stage=root.dataset.step="mountains";
      spot.classList.add("born");
      road.hidden=true;
      const start=id==="rex"?climb:navigate;
      mountains=start({root,actor,spot,controls,counter,title,later,finish,id,quest,initialLevel:shortcut===7?3:0});
    }
    function chooseColor() {
      egg.remove();
      step("color",skins.map(([name,light,base,dark],i)=>
        `<button data-color="${i}" aria-label="${name}" style="background:radial-gradient(circle at 30% 20%,${light},${base} 51%,${dark})"></button>`).join(""));
    }
    const region={rex:"🏔️ В горы",plesio:"🪸 К рифам",ptero:"🌈 В небо"}[id];
    step("egg",`<button class="rex-skip" data-start="4">${region} · 4</button>
      <button class="rex-skip" data-start="7">⭐ Уровень 7</button>`);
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
      controls.replaceChildren();
      egg.classList.add("broken");
      const half=egg.cloneNode(true);
      half.classList.add("other");
      half.querySelector("defs").remove();
      egg.after(half);
      spot.classList.add("born");
      Audio.chirp();
      later(()=>{
        half.remove();
        chooseColor();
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
      if(stage==="egg" && btn.classList.contains("rex-skip")) {
        shortcut=+btn.dataset.start;
        spot.classList.add("born");
        chooseColor();
      } else if(stage==="color") {
        root.style.cssText=skinStyle(skins[+btn.dataset.color]);
        Audio.correct();
        bounce();
        busy=true;
        later(()=>{
          busy=false;
          if(shortcut) return startMountains();
          step("food",Array.from({length:5},(_,i)=>`<button data-food aria-label="${names[meal]} ${i+1}">${mealIcon}</button>`).join(""));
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
    let level=0;
    function trail() {
      const {key,lanes:count,goal}=levels[level];
      const course=level===2 ? [food,extra[0],food,extra[1],...pattern] : pattern;
      step(key,"","trail");
      root.dataset.level=level+1;
      root.style.setProperty("--lanes",count);
      title.textContent=`Уровень ${level+1} · ${prompts[key][0]}`;
      actor.classList.add("run");
      road.hidden=false;
      road.innerHTML=Array.from({length:count},(_,i)=>`<div data-lane="${i}" aria-hidden="true"></div>`).join("");
      const lanes=[...road.children];
      let paused=false,lane=Math.floor(count/2), score=0, index=0, target, type, targetLane, x, action, previous;
      const track=i=>(i+.5)*100/count;
      function change(i) {
        if(i!==lane) {
          const angle=(canDodge?15:7)*Math.sign(i-lane);
          actor.animate([{rotate:"0deg"},{rotate:angle+"deg"},{rotate:"0deg"}],440);
        }
        lane=i;
        spot.style.top=`calc(var(--road-top) + var(--road-height) * ${track(i)/100})`;
        lanes.forEach((b,j)=>b.classList.toggle("current",j===lane));
      }
      change(lane);
      counter.innerHTML=sprites[food]+`<span>0 / ${goal}</span>`;
      const progress=counter.querySelector("span");
      function spawn(bonus=false) {
        type=bonus?food:course[index++%course.length];
        targetLane=type===food ? (lane+1+Math.floor(Math.random()*(count-1)))%count : lane;
        target=document.createElement("button");
        target.className="rex-target";
        target.dataset.item=type;
        target.setAttribute("aria-label",names[type]);
        target.innerHTML=sprites[type];
        if(bonus){
          target.classList.add("triple");
          target.setAttribute("aria-label",names[type]+" × 3");
          target.insertAdjacentHTML("beforeend",sprites[type]+sprites[type]+"<b>×3</b>");
        }
        target.style.top=track(targetLane)+"%";
        x=bonus?84:89; action=null;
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
        const dodge=canDodge && type!==food;
        if(dodge) {
          const adjacent=targetLane===0 ? 1 : targetLane===count-1 ? count-2 :
            targetLane+(Math.random()<.5?-1:1);
          change(adjacent);
        } else change(targetLane);
        target.disabled=true;
        const reach=Math.min(36,Math.max(0,x-23)*.62);
        spot.animate([{transform:"translateX(0)"},{transform:`translateX(${reach}cqw)`,offset:.56},{transform:"translateX(0)"}],
          {duration:type===food?650:1060,easing:"ease-in-out"});
        action={start:x,elapsed:0,reach};
        if(type!==food) {
          Audio.whoosh();
          if(!dodge) {
            actor.style.setProperty("--arc",0);
            actor.classList.add("leap");
          }
        }
      }
      function advance() {
        actor.classList.remove("leap");
        target.remove();
        if(type===food && action) {
          Audio.gulp();
          bounce();
          const bonus=target.classList.contains("triple");
          score+=bonus?3:1;
          if(bonus)Audio.star();
          progress.textContent=`${score} / ${goal}`;
          counter.animate([{scale:1},{scale:1.13},{scale:1}],320);
          if(score===goal/2){
            paused=true;
            actor.classList.remove("run");
            quest.play(level+1,()=>{
              paused=false;
              actor.classList.add("run");
              previous=null;
              spawn(true);
              frame=requestAnimationFrame(tick);
            });
            return;
          }
          if(score===goal) {
            actor.classList.remove("run");
            spot.style.top="";
            road.hidden=true;
            Audio.correct();
            stage=root.dataset.step="between";
            title.textContent=`Уровень ${level+1} пройден!`;
            counter.textContent="⭐ "+progress.textContent;
            later(()=>{
              if(level===levels.length-1) startMountains();
              else { level++; trail(); }
            },1900);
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
          const eating=type===food;
          const u=Math.min(1,action.elapsed/(eating?650:1060));
          if(!canDodge && !eating) actor.style.setProperty("--arc",4*u*(1-u));
          // Cross the runner at the top of the jump, even for an early tap.
          const meet=(eating?23:19)+action.reach;
          x=u<.56 ? action.start+(meet-action.start)*u/.56 :
            meet+((eating?23:-17)-meet)*(u-.56)/.44;
          if(eating&&u>.56)target.style.scale=String((1-u)/.44);
          if(u===1) advance();
        } else {
          x-=dt*.019;
          if(x<47) {
            x=47;
            target.classList.add("waiting");
          }
        }
        target.style.left=x+"%";
        if(stage==="trail"&&!paused) frame=requestAnimationFrame(tick);
      }
      spawn();
      frame=requestAnimationFrame(tick);
    }
    this.help=()=>{
      if(quest.help)return quest.help();
      if(mountains) return mountains.help();
      if(stage==="between") return;
      Speech.say(prompts[stage==="trail"?levels[level].key:stage][1]);
      const el=stage==="egg"?egg:stage==="trail"?find("target"):controls.querySelector("button:enabled:not(.tried)");
      el?.animate([{scale:1},{scale:1.15},{scale:1}],{duration:570,iterations:2});
    };
    this.destroy=()=>{
      mountains?.destroy();
      timers.forEach(t=>clearTimeout(t));
      cancelAnimationFrame(frame);
      area.parentElement.classList.remove("yard-mode");
      root.remove();
      title.remove();
      this.help=this.destroy=null;
    };
  },
  };
}
