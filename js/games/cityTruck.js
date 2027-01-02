import { Audio } from "../audio.js";
import { Speech } from "../speech.js";
import { later, feedback, highlight } from "./forest.js";
import { shuffle } from "./forestObjects.js";
import { town, truck } from "./truckArt.js";

import { repair } from "./vehicleRepair.js";
import { archipelago, ship, shipments, rescue, fog } from "./seaVoyage.js";

const roadCargo = [
  ["🍎 Яблоки","🥕 Морковь","🍞 Хлеб","🍓 Клубника","🥛 Молоко"],
  ["⚽ Мячи","🧸 Мишки","🎨 Краски","🎁 Подарки","🥁 Барабаны"],
  ["🌻 Подсолнухи","📚 Книги","🍉 Арбузы","🎂 Торты","🎈 Шарики"],
];
const paints = {
  "Красный":"#ec413f", "Синий":"#148be8", "Зелёный":"#2ab76f",
  "Жёлтый":"#ffcb13", "Розовый":"#ff67aa", "Фиолетовый":"#9756e4",
};
const home = 0;
const startColor = paints.Синий;
const view = .48;

// A route stays on road segments, including when the viewport changes.
function route(from,to) {
  const path = [from];
  // Keep through traffic out of the garage at the corner.
  if (from < 4 && to % 4 === 0 && to !== home) {
    from += 4;
    path.push(from);
  }
  while (from%4 !== to%4) {
    from += Math.sign(to%4-from%4);
    path.push(from);
  }
  while (from !== to) {
    from += Math.sign(to-from)*4;
    path.push(from);
  }
  return path;
}

function deliveryGame(sea) {
  const batches = sea ? shipments : roadCargo;
  const terrain = sea ? archipelago : town;
  const vehicle = sea ? ship : truck;
  return { icon: vehicle(view,startColor,"📦"), start };

  function start(area,complete) {
    const layout = area.parentElement;
    layout.classList.add("dispatch-mode");
    area.innerHTML = `
      <div class="dispatch-hud">
        <span class="dispatch-count"></span><strong aria-live="polite"></strong>
        <span class="dispatch-cash" aria-label="Монеты"><b>0</b></span>
      </div>
      <div class="dispatch-map">
        <div class="dispatch-land"></div>
        <div class="dispatch-van"></div>
        <div class="dispatch-pins"></div>
      </div>`;
    const map = area.querySelector(".dispatch-map");
    // Some mobile browsers suppress the click immediately after dragging a part.
    map.addEventListener("touchend", e => {
      const button = e.target.closest("button:enabled:not(.repair-spare)");
      if (!button || !e.cancelable || e.touches.length) return;
      const touch = e.changedTouches[0];
      if (!button.contains(document.elementFromPoint(touch.clientX,touch.clientY))) return;
      e.preventDefault();
      button.click();
    }, {passive:false});
    const land = area.querySelector(".dispatch-land");
    const van = area.querySelector(".dispatch-van");
    const pins = area.querySelector(".dispatch-pins");
    const title = area.querySelector(".dispatch-hud strong");
    const counter = area.querySelector(".dispatch-count");
    const cash = area.querySelector(".dispatch-cash b");
    let points, frame, voice, task, friend="";
    const fare = () => friend === "🐢" ? 15 : 10;
    let location = 11, heading = Math.PI + view, color = startColor, cargo = "";
    let batch = 0, delivered = 0, jobs = [], driving = false, night = false;

    function announce(text,speech) {
      title.textContent = text;
      voice = speech;
      if (speech) Speech.say(speech);
    }
    function position(node,[x,y]) {
      node.style.left = x+"px";
      node.style.top = y+"px";
    }
    function draw() {
      van.innerHTML = vehicle(heading,color,cargo,night,friend);
    }
    function resize() {
      if (!map.clientWidth || !map.clientHeight) return;
      const city = terrain(map.clientWidth,map.clientHeight);
      points = city.points;
      land.innerHTML = city.svg;
      map.style.setProperty("--unit",city.unit+"px");
      if (!driving) position(van,points[location]);
      for (const pin of pins.children) position(pin,points[pin.dataset.stop]);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(map);
    resize();
    draw();

    function pin(stop,icon,label,action) {
      const button = document.createElement("button");
      button.className = "dispatch-pin";
      button.dataset.stop = stop;
      button.setAttribute("aria-label",label);
      button.textContent = icon;
      position(button,points[stop]);
      button.onclick = () => {
        if (driving || !button.isConnected) return;
        pins.replaceChildren();
        action();
      };
      pins.append(button);
    }

    function drive(target,arrive) {
      driving = true;
      Audio.whoosh();
      Speech.stop();
      title.textContent = night ? "Пора спать" : sea ? "В море" : "В пути";
      const path = route(location,target);
      let i = 1;
      function segment() {
        if (i === path.length) {
          driving = false;
          location = target;
          position(van,points[target]);
          arrive();
          return;
        }
        const start = performance.now(), initial = heading;
        const animate = now => {
          const [x,y] = points[path[i-1]];
          const [u,v] = points[path[i]];
          const angle = Math.atan2((v-y)/.63,u-x);
          const delta = Math.atan2(Math.sin(angle-initial),Math.cos(angle-initial));
          const t = Math.max(0,now-start);
          const turning = Math.abs(delta) > .05 ? 185 : 0;
          const progress = Math.max(0,Math.min(1,(t-turning)/(friend==="🐬" ? 340 : 510)));
          const next = initial+delta*(turning ? Math.min(1,t/turning) : 1);
          if (next !== heading) { heading = next; draw(); }
          position(van,[x+(u-x)*progress,y+(v-y)*progress]);
          if (progress < 1) frame = requestAnimationFrame(animate);
          else { i++; segment(); }
        };
        frame = requestAnimationFrame(animate);
      }
      segment();
    }

    let coins = 0;
    function shift() {
      const drops = shuffle([1,3,5,7,9]);
      jobs = shuffle(batches[batch]).map((label,i)=>({
        label, icon:label.split(" ")[0], from:2+i*2, to:drops[i],
      }));
      choose();
    }
    function choose() {
      task = "pickup";
      counter.textContent = `📦 ${delivered}/15`;
      announce("Выбери груз", "Выбери груз. Нажми на картинку!");
      jobs.forEach(job=>pin(job.from,job.icon,job.label,()=>drive(job.from,()=>{
        cargo = job.icon;
        draw();
        Audio.click();
        van.classList.add("loading");
        announce("Загружаем…");
        later(()=>{
          van.classList.remove("loading");
          task = "drop";
          announce("Нажми на флажок",sea ? "Груз на борту! Нажми на флажок." : "Груз в кузове! Нажми на флажок.");
          pin(job.to,"🏁","Доставить груз",()=>drive(job.to,()=>deliver(job)));
        },700);
      })));
    }
    function deliver(job) {
      task = "pay";
      jobs = jobs.filter(j=>j!==job);
      delivered++;
      counter.textContent = `📦 ${delivered}/15`;
      coins += fare();
      cash.textContent = coins;
      Audio.correct();
      announce("+"+fare()+" монет!");
      van.classList.add("unloading");
      const reward = document.createElement("div");
      reward.className = "dispatch-pay";
      reward.textContent = "+"+fare();
      map.append(reward);
      function next() {
        reward.remove();
        van.classList.remove("unloading");
        cargo = "";
        draw();
        if (jobs.length) choose();
        else if (batch < 2) breakdown();
        else if (sea) fog(map,announce,sleep);
        else sleep();
      }
      if (jobs.length === 4 && fare()===10) feedback("Груз доставлен! Ты заработала десять монет!",next,1400);
      else later(next,1400);
    }
    function breakdown() {
      task = "garage";
      van.classList.add("stalled");
      Audio.wrong();
      if (sea) announce("Нажми на якорь","Кораблю нужен ремонт. Нажми на якорь!");
      else announce("Нажми на гараж","Грузовик сломался. Нажми на гараж!");
      pin(home,sea ? "⚓" : "🔧",sea ? "Порт" : "Гараж",()=>{
        van.classList.remove("stalled");
        drive(home,service);
      });
    }
    function service() {
      task = "repair";
      const shop = document.createElement("div");
      shop.className = "truck-shop";
      shop.innerHTML = '<div class="shop-model"></div><div class="shop-tools"></div>';
      map.append(shop);
      const model = shop.firstElementChild, tools = shop.lastElementChild;
      model.innerHTML = vehicle(view,color);
      function leave() {
        Audio.correct();
        announce("Готово!");
        draw();
        later(()=>{
          shop.remove();
          batch++;
          if (sea && batch===1) rescue(map,announce,pet=>{friend=pet;draw();shift();});
          else shift();
        },950);
      }
      function paint() {
        task = "paint";
        announce("Выбери цвет",sea ? "Выбери цвет корабля!" : "Выбери новый цвет для грузовика!");
        tools.replaceChildren();
        for (const [name,shade] of Object.entries(paints)) {
          if (shade === color) continue;
          const btn = document.createElement("button");
          btn.style.background = shade;
          btn.setAttribute("aria-label",name);
          btn.onclick = () => {
            if (task !== "paint") return;
            task = "painted";
            color = shade;
            model.innerHTML = vehicle(view,color);
            tools.replaceChildren();
            leave();
          };
          tools.append(btn);
        }
      }
      function wash() {
        task = "wash";
        announce("Смой грязь",sea ? "Помой корабль. Проведи губкой по пятнам!" : "Помой грузовик. Проведи губкой по пятнам!");
        tools.textContent = "🧽";
        const sponge = document.createElement("span");
        sponge.className = "shop-sponge";
        sponge.textContent = "🧽";
        shop.append(sponge);
        const marks = [[23,34],[43,32],[56,49],[72,39],[35,54],[65,62]];
        for (const [x,y] of marks) {
          const mud = document.createElement("span");
          mud.className = "shop-mud";
          mud.style.left = x+"%";
          mud.style.top = y+"%";
          model.append(mud);
        }
        let pointer;
        function wipe(e) {
          if (e.pointerId!==pointer) return;
          const rect = shop.getBoundingClientRect();
          position(sponge,[e.clientX-rect.left,e.clientY-rect.top]);
          for(const mud of model.querySelectorAll(".shop-mud")) {
            const b = mud.getBoundingClientRect();
            if(Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)<b.width*.85+12) {
              mud.remove();
              Audio.gulp();
            }
          }
          if (!model.querySelector(".shop-mud")) {
            shop.onpointerdown = shop.onpointermove = shop.onlostpointercapture = null;
            sponge.remove();
            Audio.correct();
            later(paint,450);
          }
        }
        shop.onpointerdown = e=>{
          if (pointer!==undefined) return;
          pointer = e.pointerId;
          shop.setPointerCapture(pointer);
          sponge.hidden = false;
          wipe(e);
        };
        sponge.hidden = true;
        shop.onpointermove = wipe;
        shop.onlostpointercapture = ()=>{pointer=undefined;sponge.hidden=true;};
      }
      repair(shop,sea,batch===1,announce, batch===1 ? wash : leave);
    }

    function sleep() {
      task = "sleep";
      night = true;
      map.classList.add("dispatch-night");
      draw();
      announce("Пора спать");
      feedback(sea ? "Наступила ночь. Корабль возвращается в порт." : "Наступила ночь. Грузовик едет домой спать.",()=>drive(home,()=>{
        heading = view;
        van.innerHTML = vehicle(heading,color,"",false,friend);
        van.classList.add("asleep");
        title.textContent = "Спокойной ночи!";
        feedback(sea ? "Спокойной ночи, кораблик!" : "Спокойной ночи, грузовичок!",complete,3000);
      }),2900);
    }
    this.help = ()=>{
      if (driving) return;
      const buoy = [...map.querySelectorAll(".sea-fog button:enabled")].sort((a,b)=>a.dataset.number-b.dataset.number)[0];
      const target = buoy || map.querySelector(".dispatch-pin,.broken-part,.repair-spare:enabled,.shop-mud,.shop-tools button,.sea-rescue button:enabled");
      if (target?.classList.contains("repair-spare")) {
        highlight(map.querySelector('.gap-part[data-part="'+target.dataset.part+'"]'));
      }
      if (target) highlight(target);
      if (voice && task!=="sleep") Speech.say(voice);
    };
    this.destroy = ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      layout.classList.remove("dispatch-mode");
      area.replaceChildren();
      this.help = null;
    };
    shift();
  }
}

export const CityTruck = deliveryGame(false);
export const SeaVoyage = deliveryGame(true);
