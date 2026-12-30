import { Audio } from "../audio.js";
import { Speech } from "../speech.js";
import { items } from "./rexArt.js";
import { group, path, repeat, rect } from "./jigsawArt.js";

// Digits give the height of each landing. A dash is an empty space.
const routes = [
  ["Зелёные холмы", "0011223", "Нажми стрелку вправо, чтобы шагнуть. Стрелка вверх поможет запрыгнуть на уступ!"],
  ["Скалы заката", "01-1121-222-3", "Пятый уровень! Перепрыгивай через пропасти и собирай мясо!"],
  ["Снежные пики", "0-112-321-12-21-23", "Шестой уровень! Прыгай с вершины на вершину!"],
  ["Каменные арки", "0011-2211-122-33223", "Смотри, низкие скалы! Под ними иди шагом. Через провалы прыгай!"],
  ["Огненная гора", "0022-321-33210-22-1133", "Прыгай через лаву! На пружинке ты взлетишь ещё выше!"],
  ["Золотая вершина", "0-22113-332210-221-133-2233", "Последняя вершина! Чередуй шаги и прыжки."],
];
const peak=path("M0 500L317 0 655 500Z","var(--peak)")+
  path("M317 0L655 500 428 500 352 319 381 301 311 148Z","#22366444")+
  path("M178 219L317 0 478 238 373 163 341 202 292 122 266 180 246 145Z","#fffaf1");
const pine=rect(0,-71,16,74,"#664237")+
  path("M8-190L-39-101H-19L-57-50H-34L-68-8H84L50-50H73L35-101H54Z","var(--pine)")+
  path("M8-190V-8H84L50-50H73L35-101H54Z","#06275e33");
const panorama=`<svg class="summits" viewBox="0 0 1400 700" preserveAspectRatio="none" aria-hidden="true">
  ${repeat(5,i=>group(i*338-245,100+i%2*104,1,peak))}
  ${path("M0 362Q232 560 534 403T1192 413L1400 371V700H0Z","var(--foothill)")}
  ${repeat(20,i=>group(i*78-41,498+i%3*32,.36+(i*19%11)/17,pine))}
  ${path("M0 470Q319 382 648 502T1400 450V700H0Z","var(--pine)")}
</svg>`;
const arrow = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 37H49V14Q49 6 57 11L93 45Q98 50 93 55L57 89Q49 94 49 86V63H12Q7 63 7 57V43Q7 37 12 37Z" fill="#fff" stroke="#17385f" stroke-width="4"/></svg>';

export function climb({root,actor,spot,controls,counter,title,later,finish,initialLevel=0}) {
  const view=document.createElement("div");
  view.className="ridge";
  view.innerHTML=panorama+'<div class="ridge-path"></div>';
  root.insertBefore(view,spot);
  const trail=view.lastElementChild;
  controls.innerHTML=`<button data-action="step" aria-label="Шаг вправо">${arrow}</button>
    <button data-action="jump" aria-label="Прыжок вверх и вправо">${arrow}</button>`;
  let level=initialLevel, stops, at, locked, frame;
  function paint(x,h,lift=0) {
    trail.style.setProperty("--scroll",-x);
    view.firstElementChild.style.translate=(-x*.9)+"% 0";
    spot.style.setProperty("--height",h);
    actor.style.setProperty("--rise",lift);
  }
  function begin() {
    const [name,route,instructions]=routes[level];
    root.dataset.level=level+4;
    title.textContent=`${level+4} · ${name}`;
    at=0;
    locked=false;
    stops=[];
    [...route].forEach((ch,x)=>{ if(ch!=="-") stops.push({x,h:Number(ch)}); });
    stops.forEach((s,i)=>{
      s.arch=level>=3 && s.h===stops[i-1]?.h && s.x===stops[i-1].x+1;
      s.spring=stops[i+1]?.h-s.h===2;
    });
    trail.innerHTML=stops.map(({x,h,arch,spring},i)=>`<div class="ridge-block" style="--column:${x};--height:${h}">
      ${arch?'<span class="ridge-arch">➜</span>':""}
      ${spring?'<span class="ridge-spring">↑</span>':""}
      ${i?'<div class="ridge-meat">'+items.meat+'</div>':""}
      ${i===stops.length-1?'<span class="ridge-flag">🚩</span>':""}
    </div>`).join("");
    paint(0,0);
    counter.innerHTML=items.meat+`<span>0 / ${stops.length-1}</span>`;
    Speech.say(instructions);
    hint();
  }
  function needsJump() {
    return stops[at+1].x-stops[at].x>1 || stops[at+1].h>stops[at].h;
  }
  function hint() {
    if(locked) return;
    const button=controls.children[needsJump()?1:0];
    button.animate([{scale:1},{scale:1.13,filter:"brightness(1.3)"},{scale:1}],{duration:570,iterations:2});
  }
  function move(jump) {
    if(locked) return;
    if((!jump && needsJump()) || (jump && stops[at+1].arch)) {
      Audio.wrong();
      actor.animate([{translate:"0"},{translate:"7% 0"},{translate:"0"}],250);
      hint();
      return;
    }
    locked=true;
    const from=stops[at], to=stops[at+1];
    if(jump) Audio.whoosh(); else Audio.click();
    actor.classList.add("run");
    actor.classList.toggle("airborne",jump);
    let start;
    function animate(now) {
      start??=now;
      const t=Math.min(1,(now-start)/(from.spring?850:jump?680:420));
      const x=from.x+(to.x-from.x)*t;
      const h=from.h+(to.h-from.h)*(jump?t:t*t);
      paint(x,h,jump?(from.spring?5:4)*t*(1-t):0);
      if(t<1) {frame=requestAnimationFrame(animate);return;}
      actor.classList.remove("run","airborne");
      at++;
      trail.children[at].querySelector(".ridge-meat").remove();
      counter.querySelector("span").textContent=at+" / "+(stops.length-1);
      counter.animate([{scale:1},{scale:1.14},{scale:1}],260);
      Audio.gulp();
      if(at<stops.length-1) {
        locked=false;
        if(level===0) hint();
        return;
      }
      Audio.correct();
      if(level<routes.length-1) {
        title.textContent=`Уровень ${level+4} пройден!`;
        later(()=>{level++;begin();},1700);
      } else {
        controls.hidden=true;
        title.textContent="Рекс на вершине!";
        Speech.say("Ура! Рекс покорил все горы!");
        actor.classList.add("dance");
        later(finish,3000);
      }
    }
    frame=requestAnimationFrame(animate);
  }
  controls.onclick=e=>{
    const button=e.target.closest("[data-action]");
    if(button) move(button.dataset.action==="jump");
  };
  begin();
  return {
    keys(e) {
      if(e.key!=="ArrowUp" && e.key!=="ArrowRight") return;
      e.preventDefault();
      if(!e.repeat) move(e.key==="ArrowUp");
    },
    help(){
      Speech.say(routes[level>=3?level:0][2]);
      hint();
    },
    destroy(){ cancelAnimationFrame(frame); },
  };
}
