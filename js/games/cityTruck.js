import { Audio } from "../audio.js";
import { Speech } from "../speech.js";
import { later, feedback, highlight } from "./forest.js";
import { shuffle } from "./forestObjects.js";
import { town, truck } from "./truckArt.js";

const batches = [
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

export const CityTruck = {
  icon: truck(view,startColor,"📦"),

  start(area,complete) {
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
    const land = area.querySelector(".dispatch-land");
    const van = area.querySelector(".dispatch-van");
    const pins = area.querySelector(".dispatch-pins");
    const title = area.querySelector(".dispatch-hud strong");
    const counter = area.querySelector(".dispatch-count");
    const cash = area.querySelector(".dispatch-cash b");
    let points, frame, voice, task;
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
      van.innerHTML = truck(heading,color,cargo,night);
    }
    function resize() {
      if (!map.clientWidth || !map.clientHeight) return;
      const city = town(map.clientWidth,map.clientHeight);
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
      title.textContent = night ? "Едем спать" : "В пути";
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
          const progress = Math.max(0,Math.min(1,(t-turning)/510));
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
          announce("Нажми на флажок","Груз в кузове! Нажми на флажок.");
          pin(job.to,"🏁","Доставить груз",()=>drive(job.to,()=>deliver(job)));
        },700);
      })));
    }
    function deliver(job) {
      task = "pay";
      jobs = jobs.filter(j=>j!==job);
      delivered++;
      counter.textContent = `📦 ${delivered}/15`;
      cash.textContent = delivered*10;
      Audio.correct();
      announce("+10 монет!");
      van.classList.add("unloading");
      const reward = document.createElement("div");
      reward.className = "dispatch-pay";
      reward.textContent = "+10";
      map.append(reward);
      function next() {
        reward.remove();
        van.classList.remove("unloading");
        cargo = "";
        draw();
        if (jobs.length) choose();
        else if (batch < 2) breakdown();
        else sleep();
      }
      if (jobs.length === 4) feedback("Груз доставлен! Ты заработала десять монет!",next,1400);
      else later(next,1400);
    }
    function breakdown() {
      task = "garage";
      van.classList.add("stalled");
      Audio.wrong();
      announce("Нажми на гараж","Грузовик сломался. Нажми на гараж!");
      pin(home,"🔧","Гараж",()=>{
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
      model.innerHTML = truck(view,color);
      function leave() {
        Audio.correct();
        announce("Готово!");
        draw();
        later(()=>{shop.remove();batch++;shift();},950);
      }
      function paint() {
        task = "paint";
        announce("Выбери цвет","Выбери новый цвет для грузовика!");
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
            model.innerHTML = truck(view,color);
            tools.replaceChildren();
            leave();
          };
          tools.append(btn);
        }
      }
      function wash() {
        task = "wash";
        announce("Смой грязь","Помой грузовик. Проведи губкой по пятнам!");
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
      announce("Закрути три гайки","Почини грузовик. Нажми на три гайки!");
      tools.textContent = "🔧";
      for (const [x,y] of [[22,49],[46,38],[69,57]]) {
        const nut = document.createElement("button");
        nut.className = "shop-nut";
        nut.style.left = x+"%";
        nut.style.top = y+"%";
        nut.textContent = "🔩";
        nut.setAttribute("aria-label","Закрутить гайку");
        nut.onclick = () => {
          nut.disabled = true;
          nut.textContent = "✓";
          Audio.railClack();
          if (!model.querySelector("button:enabled")) later(()=>{
            model.querySelectorAll("button").forEach(b=>b.remove());
            if (batch === 1) wash(); else leave();
          },550);
        };
        model.append(nut);
      }
    }

    function sleep() {
      task = "sleep";
      night = true;
      map.classList.add("dispatch-night");
      draw();
      announce("Пора спать");
      feedback("Наступила ночь. Грузовик едет домой спать.",()=>drive(home,()=>{
        heading = view;
        van.innerHTML = truck(heading,color);
        van.classList.add("asleep");
        title.textContent = "Спокойной ночи!";
        feedback("Спокойной ночи, грузовичок!",complete,3000);
      }),2900);
    }
    this.help = ()=>{
      if (driving) return;
      const target = map.querySelector(".dispatch-pin,.shop-nut:enabled,.shop-mud,.shop-tools button");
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
  },
};
