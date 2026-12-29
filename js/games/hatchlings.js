import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { dragons } from "./dragons.js";
import { dinosaurs } from "./dinosaurs.js";
import { animal, egg, sand, gem, cloud, lantern, star, dirt, scene } from "./hatchlingArt.js";

const steps = {
  dig: ["Найди яйца","Нажимай на кучки песка. Под ними спрятались яйца!","🏝️"],
  hatch: ["Постучи по яйцам","Постучи по каждому яйцу несколько раз. Помоги малышам вылупиться!","🥚"],
  feed: ["Угости малышей","Посмотри, кто что хочет съесть. Дай каждому малышу его угощение!","🍎"],
  wash: ["Умой малышей","Перетащи дождевую тучку к каждому динозаврику. Смоем грязь!","🌧️"],
  family: ["Где моя мама?","Найди каждому динозаврику похожую на него маму. Перетащи малыша к маме!","🦕"],
  gem: ["Подбери кристаллы","Подари каждому яйцу кристалл такого же цвета!","💎"],
  flight: ["Лети за звёздочкой","Нажимай на сияющие звёздочки. Научим драконят летать!","⭐"],
  light: ["Зажги фонарики","Нажми на каждого дракончика. Пусть он зажжёт свой фонарик!","🏮"],
};
const foods = ["🍎","🍓","🥕","🍇"];
const names = ["Яблоко","Клубника","Морковка","Виноград"];
function shuffle(items) {
  const a = [...items];
  for (let i=a.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
export function hatchlings(magic) {
  const story = magic ? ["gem","hatch","feed","flight","light"] : ["dig","hatch","feed","wash","family"];
  const pool = magic ? dragons : dinosaurs;
  return {
    icon: animal(pool[magic ? 4 : 0],"map"),
    start(area, finish) {
      area.parentElement.classList.add("yard-mode");
      const title = document.createElement("div");
      title.className = "yard-title";
      document.getElementById("btn-help").before(title);
      area.innerHTML = `<section class="kids ${magic?"magic":""}">
        ${scene(magic)}${scene(magic,true)}
        <div class="kids-track">${story.map(key=>"<span>"+steps[key][2]+"</span>").join("")}
          <b aria-live="polite"></b></div>
        <div class="kids-field"></div><div class="kids-tray"></div>
      </section>`;
      const root = area.firstElementChild;
      const field = root.querySelector(".kids-field"), tray = root.querySelector(".kids-tray");
      const score = root.querySelector("b");
      const kids = shuffle(pool).slice(0,4);
      const ids = [0,1,2,3], wishes = shuffle(ids);
      const color = i => kids[i].egg || kids[i].colors[0];
      const pet = i => animal(kids[i],"pet");
      const draggable = ["feed","family","wash","gem"];
      let stage = 0, key, done, timer, selected, drag, misses, route;
      const targets = [], tools = [];
      function select(tool) {
        selected?.classList.remove("picked");
        selected = tool;
        tool?.classList.add("picked");
      }
      function cancel() {
        if (!drag) return;
        drag.ghost.remove();
        if (root.hasPointerCapture(drag.id)) root.releasePointerCapture(drag.id);
        drag = null;
      }
      function hint() {
        if (done===4) return;
        const i = selected && key!=="wash" ? +selected.dataset.tool :
          targets.findIndex(t=>!t.disabled && !t.classList.contains("rest"));
        const flash = el=>el?.animate([{scale:1},{scale:1.13,filter:"drop-shadow(0 0 10px gold)"},{scale:1}],{duration:720,iterations:2});
        flash(targets[i]);
        flash(tools[key==="wash"?0:i]);
      }
      function success(i) {
        const t = targets[i];
        t.disabled = true;
        t.classList.add("happy");
        t.insertAdjacentHTML("beforeend",'<span class="kids-heart">❤</span>');
        score.textContent = ++done+" / 4";
        if (done===4) {
          Speech.stop();
          const last = stage===story.length-1;
          if (last) {
            title.textContent = magic ? "Как красиво!" : "Все дома!";
            Audio.star();
          }
          timer = setTimeout(()=>{ if(last) finish(); else {stage++; render();} },last?2600:1350);
        }
      }
      function act(i) {
        const t = targets[i];
        if (t.disabled || t.classList.contains("rest")) return;
        if (draggable.includes(key)) {
          if (!selected) {
            select(tools[key==="wash"?0:i]);
            hint();
            return;
          }
          if (key!=="wash" && +selected.dataset.tool!==i) {
            Audio.wrong();
            t.animate([{translate:"-4% 0"},{translate:"4% 0"},{translate:"0 0"}],220);
            if (++misses>=2) hint();
            return;
          }
          misses = 0;
          if (key!=="wash") selected.disabled = true;
          select(null);
          if (key==="gem") {
            t.innerHTML = egg(color(i))+'<span class="kids-jewel">'+gem(color(i))+'</span>';
            Audio.correct();
          } else if (key==="family") {
            t.insertAdjacentHTML("beforeend",'<span class="kids-baby">'+pet(i)+'</span>');
            Audio.chirp();
          } else {
            t.innerHTML = pet(i);
            if (key==="wash") t.insertAdjacentHTML("beforeend",'<span class="kids-rain">'+cloud+'</span>');
            Audio.gulp();
          }
        } else if (key==="hatch" || key==="dig") {
          const hits = ++t.hits;
          Audio.peck();
          if (key==="dig") {
            const cover = t.querySelector(".kids-sand");
            t.classList.add("found");
            cover.style.translate = (hits*8)+"% "+(hits*10)+"%";
            cover.style.scale = 1-hits*.19;
            if (hits<3) return;
            cover.remove();
            Audio.correct();
          } else {
            if (hits<4) {
              t.innerHTML = egg(color(i),hits);
              t.animate([{rotate:"-9deg"},{rotate:"9deg"},{rotate:"0deg"}],190);
              return;
            }
            t.innerHTML = pet(i);
            Audio.chirp();
          }
        } else if (key==="flight") {
          Audio.whoosh();
          t.classList.add("flying");
          t.querySelector(".kids-star").remove();
          if (route.length) targets[route.shift()].classList.remove("rest");
        } else {
          t.classList.add("lit");
          Audio.correct();
        }
        success(i);
      }
      function render() {
        cancel();
        select(null);
        done = misses = 0;
        key = story[stage];
        title.textContent = steps[key][0];
        root.dataset.stage = key;
        score.textContent = "0 / 4";
        root.querySelectorAll(".kids-track span").forEach((el,i)=>el.className=i===stage?"now":i<stage?"past":"");
        field.replaceChildren();
        tray.replaceChildren();
        tools.length = 0;
        route = shuffle(ids);
        for (const i of ids) {
          const t = document.createElement("button");
          t.dataset.kid = i;
          t.hits = 0;
          t.setAttribute("aria-label",["dig","hatch","gem"].includes(key) ? "Яйцо "+(i+1) : kids[i].name);
          t.style.setProperty("--delay", -i*.43+"s");
          if (key==="dig") t.innerHTML = egg(color(i))+'<span class="kids-sand">'+sand+'</span>';
          if (key==="gem" || key==="hatch") t.innerHTML = egg(color(i));
          if (key==="feed") t.innerHTML = pet(i)+'<span class="kids-wish">'+foods[wishes[i]]+'</span>';
          if (key==="wash") t.innerHTML = pet(i)+'<span class="kids-mud">'+dirt+'</span>';
          if (key==="family") t.innerHTML = animal(kids[i],"mom");
          if (key==="flight" || key==="light") {
            if(key==="flight" && i!==route[0]) t.className = "rest";
            t.innerHTML = '<span class="kids-star">'+(key==="flight"?star:lantern)+'</span><span class="kids-flier">'+pet(i)+'</span>';
          }
          t.onclick = ()=>act(i);
          targets[i] = t;
          field.append(t);
        }
        route.shift();
        tray.hidden = !draggable.includes(key);
        const order = key==="wash"?[0]:shuffle(ids);
        if (order.length>1 && order.every((id,i)=>id===i)) order.push(order.shift());
        if (!tray.hidden) for (const i of order) {
          const b = document.createElement("button");
          b.dataset.tool = i;
          const [label,body] = {
            feed:[names[wishes[i]],foods[wishes[i]]],
            wash:["Тучка",cloud], family:[kids[i].name,animal(kids[i],"little")],
            gem:["Кристалл "+(i+1),gem(color(i))],
          }[key];
          b.innerHTML = body;
          b.setAttribute("aria-label",label);
          b.onclick = e=>{if(e.detail===0) select(b);};
          tools[i] = b;
          tray.append(b);
        }
        Speech.say(steps[key][1]);
      }
      root.onpointerdown = e=>{
        const tool = e.target.closest("button[data-tool]:enabled");
        if (!tool || drag || done===4 || e.button!==0) return;
        select(tool);
        Audio.click();
        const ghost = tool.cloneNode(true);
        ghost.className = "kids-ghost";
        ghost.hidden = true;
        ghost.removeAttribute("data-tool");
        ghost.tabIndex = -1;
        root.append(ghost);
        root.setPointerCapture(e.pointerId);
        drag = {id:e.pointerId,x:e.clientX,y:e.clientY,ghost};
      };
      root.onpointermove = e=>{
        if (drag?.id!==e.pointerId || Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7) return;
        const box = root.getBoundingClientRect();
        drag.ghost.hidden = false;
        drag.ghost.style.left = (e.clientX-box.left)+"px";
        drag.ghost.style.top = (e.clientY-box.top)+"px";
      };
      root.onpointerup = e=>{
        if (drag?.id!==e.pointerId) return;
        cancel();
        const t = document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-kid]");
        if (t) act(+t.dataset.kid);
      };
      root.onlostpointercapture = root.onpointercancel = e=>{if(drag?.id===e.pointerId) cancel();};
      this.help = ()=>{ Speech.say(steps[key][1]); hint(); };
      this.destroy = ()=>{
        clearTimeout(timer);
        cancel();
        title.remove();
        root.remove();
        area.parentElement.classList.remove("yard-mode");
        this.help = this.destroy = null;
      };
      render();
    },
  };
}
