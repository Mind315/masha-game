import { guideFor } from "./dinoQuest.js";
import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { seaItems } from "./plesioArt.js";
import { skyItems } from "./pteroArt.js";

// Each digit is a height, from the bottom up. Blue currents carry the
// character two heights in one move on the final two courses.
const courses=[
  ["Лагуна","Белые облака","1122112","1100112"],
  ["Коралловый риф","Долина ветров","1223210012","1121012232"],
  ["Морские гроты","Скалы","1012321121012","1232101123221"],
  ["Сияющие кольца","Солнечные ворота","1210012321232101","1101232121011232"],
  ["Быстрое течение","Восходящий ветер","10213132021023131","11320213121312310"],
  ["Залив сокровищ","За радугой","13102132023120213120","10213201312021310213"],
];
export function navigate({root,actor,spot,controls,counter,title,later,finish,id,quest,initialLevel}) {
  root.dataset.step="navigate";
  const air=id==="ptero"?1:0;
  const prize=air?skyItems.star:seaItems.fish;
  const obstacles=air?[skyItems.storm,skyItems.kite,skyItems.wind,skyItems.balloon]:
    [seaItems.weed,seaItems.jelly,seaItems.urchin,seaItems.crab];
  const field=document.createElement("div");
  field.className="passage";
  root.insertBefore(field,spot);
  controls.replaceChildren();
  actor.classList.add("run");
  let level=initialLevel,route,at,locked,frame,destination;
  const delta=()=>route[at+1]-route[at];
  const instruction=guideFor(id);
  function position(x,y) {
    field.style.setProperty("--shift",-x);
    spot.style.setProperty("--height",y);
  }
  function begin() {
    root.dataset.level=level+4;
    route=[...courses[level][2+air]].map(Number);
    title.textContent=`${level+4} · ${courses[level][air]}`;
    at=destination=0;
    locked=false;
    counter.innerHTML=prize+`<span>0 / ${route.length-1}</span>`;
    field.innerHTML=route.map((h,i)=>{
      if(!i) return "";
      const hazard=obstacles[(i+level)%obstacles.length];
      const obstacleRow=route[i-1]===h?(h<2?h+1:h-1):route[i-1];
      const double=Math.abs(h-route[i-1])===2;
      return `<div class="passage-column" style="--column:${i}">
        <button class="passage-goal ${double?"current":""}" data-stop="${i}" aria-label="${air?"Звёздочка":"Рыбка"} ${i}" style="--row:${h}">${prize}</button>
        ${double?'<span class="passage-flow" style="--row:'+((h+route[i-1])/2)+'">'+"✦"+'</span>':""}
        ${level>0?'<div class="passage-avoid" style="--row:'+obstacleRow+'">'+hazard+'</div>':""}
        ${level>=3 && h>=2 && obstacleRow!==0?'<div class="passage-wall" style="--row:0"></div>':""}
        ${level>=3 && h<2 && obstacleRow!==3?'<div class="passage-avoid" style="--row:3">'+(air?skyItems.storm:seaItems.log)+'</div>':""}
      </div>`;
    }).join("");
    position(0,route[0]);
    mark();
    Speech.say(instruction);
  }
  function mark(){
    field.children[at].classList.add("next");
    if(destination>at)move();
  }
  function hint(){
    if(locked) return;
    field.children[at].querySelector("button").animate([{scale:1},{scale:1.28},{scale:1}],{duration:540,iterations:2});
  }
  function move() {
    if(locked)return;
    const dy=delta(),dir=Math.sign(dy);
    locked=true;
    Audio.whoosh();
    const boost=Math.abs(dy)===2;
    const duration=boost?810:580;
    let start;
    function tick(now){
      start??=now;
      const t=Math.min(1,(now-start)/duration);
      const u=t*t*(3-2*t);
      // The camera follows slightly behind, so the hero glides towards the prize.
      root.style.setProperty("--lead",Math.sin(Math.PI*t)*.46);
      position(at+u,route[at]+dy*u);
      actor.style.rotate=(-dir*18*Math.sin(t*Math.PI))+"deg";
      if(t<1){frame=requestAnimationFrame(tick);return;}
      actor.style.rotate="";
      field.children[at].classList.remove("next");
      field.children[at].hidden=true;
      at++;
      counter.querySelector("span").textContent=at+" / "+(route.length-1);
      counter.animate([{scale:1},{scale:1.13},{scale:1}],260);
      if(air) Audio.chirp(); else Audio.gulp();
      if(at<route.length-1) {
        const proceed=()=>{locked=false;mark();};
        if(at===Math.floor((route.length-1)/2))quest.play(level+4,proceed);
        else proceed();
      } else if(level<courses.length-1) {
        Audio.correct();
        title.textContent=`Уровень ${level+4} пройден!`;
        later(()=>{level++;begin();},1700);
      } else {
        controls.hidden=true;
        title.textContent=air?"Радуга найдена!":"Сокровища найдены!";
        field.innerHTML="";
        field.style.setProperty("--shift",0);
        root.classList.add("arrived");
        Audio.star();
        Speech.say(air?"Ура! Мы долетели до радуги!":"Ура! Мы нашли подводные сокровища!");
        later(finish,3300);
      }
    }
    frame=requestAnimationFrame(tick);
  }
  field.onclick=e=>{
    const goal=e.target.closest("[data-stop]");
    if(!goal||locked||+goal.dataset.stop<=at)return;
    destination=+goal.dataset.stop;
    goal.classList.add("picked");
    move();
  };
  begin();
  return {
    help(){Speech.say(instruction);hint();},
    destroy(){cancelAnimationFrame(frame);},
  };
}
