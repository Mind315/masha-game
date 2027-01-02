import { Audio } from "../audio.js";
import { Speech } from "../speech.js";
import { later, feedback, highlight } from "./forest.js";
import { skyline, mountains, woodland, engine, headlights, cars, stationArt } from "./cityRailArt.js";
import { loadWagon, railPuzzle } from "./railFreight.js";
import { nightYard } from "./railYard.js";
import { garage } from "./railGarage.js";
import { railTask } from "./railTask.js";
import { tapButton } from "./cityPlay.js";

const dayRoute = [
  ["Яблоневый сад", "яблоки", 1],
  ["Оранжерея", "цветы", 2],
  ["Мастерская", "подарки", 2],
  ["Детский сад", "подарками", 2],
  ["Парк", "цветами", 3],
  ["Рынок", "яблоками", 3],
];

const nightRoute = [
  ["Лавка света", "фонари", 1],
  ["Пекарня", "булочки", 2],
  ["Фабрика игрушек", "игрушки", 2],
  ["Детский клуб", "игрушками", 2],
  ["Горное кафе", "булочками", 3],
  ["Лесная станция", "фонарями", 3],
];

const forestRoute = [
  ["Карьер", "камни", 1],
  ["Лесоповал", "брёвна", 2],
  ["Лесопилка", "доски", 2],
  ["Домик лесника", "досками", 2],
  ["Плотина", "брёвнами", 3],
  ["Каменный мост", "камнями", 3],
];

const landscape = level => `<div class="rail-sun"></div>${[skyline,mountains,woodland][level]()}<div class="rail-track"></div>`;

const truck = `<g class="rail-truck" stroke="#1b314b" stroke-width="5" stroke-linejoin="round">
  <rect x="83" y="46" width="172" height="122" rx="9" fill="#ffb430"/>
  <path d="M101 62H235M101 78H235" stroke="#ffdc72"/>
  <path d="M5 176V129L31 79H84V163H255V181H5Z" fill="#f36442"/>
  <path d="M16 130L37 92H68V130Z" fill="#bcf0ff"/>
  <path d="M4 151H20" stroke="#fff9ac" stroke-width="10"/>
  ${[49,171,222].map(x=>`<circle cx="${x}" cy="189" r="23" fill="#243a53"/><circle cx="${x}" cy="189" r="11" fill="#abcde5"/>`).join("")}
</g>`;

export const CityTrain = {
  decorate(map) {
    map.insertAdjacentHTML("afterbegin", landscape(0));
    map.querySelector(".city-train-icon").innerHTML = `<svg viewBox="-4 -20 280 245" aria-hidden="true">${engine}</svg>`;
  },

  start(area, complete) {
    const layout = area.parentElement;
    layout.classList.add("rail-mode");
    area.innerHTML = `
      <div class="rail-scene"></div>
      <div class="rail-panel">
        <div class="rail-ticket">
          <strong aria-live="polite"></strong>
          <div class="rail-code"></div>
        </div>
        <div class="rail-keys">${[..."1234567890"].map(d => `<button type="button">${d}</button>`).join("")}</div>
      </div>`;
    const scene = area.querySelector(".rail-scene");
    const instruction = area.querySelector(".rail-ticket strong");
    const slots = area.querySelector(".rail-code");
    const keys = area.querySelector(".rail-keys");
    let route, wagons, sign, level;
    function setup(index) {
      level = index;
      route = [dayRoute,nightRoute,forestRoute][level];
      const night = level === 1;
      stop = 0;
      scene.classList.toggle("rail-night", night);
      scene.innerHTML = `${landscape(level)}
        <div class="rail-sign"></div>
        <svg class="rail-train" viewBox="${night ? '0 -22 1120 236' : '0 -22 1000 236'}" aria-hidden="true">
          <g class="rail-consist"><g transform="translate(710 0)">${engine}</g>${cars(level).join("")}${night ? headlights : ""}</g>
        </svg>`;
      sign = scene.querySelector(".rail-sign");
      wagons = [...scene.querySelectorAll(".rail-wagon")];
      wagons.forEach(w => w.classList.add("waiting", "empty"));
    }
    let stop = 0;
    let code = "";
    let digit = 0;
    let locked = true;
    const hint = () => {
      if (locked) return;
      const n = Number(code[digit]);
      highlight(keys.children[(n + 9) % 10]);
      Speech.say(n ? `Найди число ${Speech.numberWord(n).toLowerCase()}!` : "Найди цифру ноль!");
    };
    this.help = hint;

    const arrive = () => {
      scene.classList.remove("rolling");
      const [station, cargo, length] = route[stop];
      const loading = stop < 3;
      const index = loading ? stop : route.length - 1 - stop;
      const size = level === 1 ? 2 : 1;
      const group = wagons.slice(index*size, (index+1)*size);
      sign.textContent = level === 1 ? `${stop-2} / 3 · ${station}` : `${stop+1} / 6 · ${station}`;
      for (const wagon of group) {
        wagon.classList.remove("waiting");
        wagon.classList.add("selected");
      }
      if (!loading) return enterCode(group, length, cargo);
      this.help = loadWagon(area, level, index, () => {
        group[0].classList.remove("empty");
        group[0].classList.add("loose");
        enterCode(group, length);
      });
    };

    const enterCode = (group, length, cargo) => {
      this.help = hint;
      const loading = !cargo;
      const power = 10 ** (length - 1);
      const previous = code;
      do {
        code = String(power + Math.floor(Math.random() * 9 * power));
      } while (code === previous);
      digit = 0;
      for (const wagon of group) wagon.querySelector("text").textContent = code;
      instruction.textContent = loading ? "Прицепи вагон" : level === 1 ? "Отцепи два вагона" : "Отцепи вагон";
      slots.innerHTML = [...code].map(d => `<span>${d}</span>`).join("");
      slots.firstChild.className = "current";
      keys.inert = false;
      locked = false;
      Speech.say(loading ? "Вагон полон! Введи код, чтобы прицепить вагон." :
        level === 1 ? "Отцепи два вагона. Нажми цифры по порядку." :
        `Отцепи вагон с ${cargo}. Нажми цифры по порядку.`);
    };

    const resume = () => {
      this.help = hint;
      travel();
    };
    const puzzle = () => {
      this.help = railPuzzle(area, level, resume);
    };
    const nightPickup = () => {
      this.help = nightYard(area, () => {
        stop = 3;
        wagons.forEach(w => w.classList.remove("waiting", "empty"));
        this.help = railTask(area, level, puzzle);
      });
    };

    function travel() {
      locked = true;
      keys.inert = true;
      instruction.textContent = "В путь!";
      slots.innerHTML = "<b>● ● ●</b>";
      scene.classList.add("rolling");
      scene.querySelector(".rail-place")?.remove();
      sign.insertAdjacentHTML("beforebegin", stationArt(stop, level));
      Audio.whistle();
      for (let i=0; i<5; i++) later(() => Audio.railClack(), 300 + 270*i);
      later(arrive, 1800);
    }

    const repair = () => {
      this.help = garage(area, level === 0, () => {
        this.help = hint;
        setup(level + 1);
        instruction.textContent = level === 1 ? "Ночной рейс" : "Лесной рейс";
        sign.textContent = "Уровень " + (level + 1);
        slots.innerHTML = level === 1 ? "<b>🌙</b>" : "<b>🌲</b>";
        feedback(level === 1 ? "Наступила ночь! Включаем фары и отправляемся в горы!" :
          "Паровоз починен! Отправляемся в лес!", level === 1 ? nightPickup : travel, 1900);
      });
    };

    function breakdown() {
      slots.replaceChildren();
      if (level === 0) {
        scene.querySelector(".rail-engine").classList.add("flat");
        instruction.textContent = "Сломались колёса!";
        Audio.wrong();
        feedback("Ой, колёса сломались! Поедем в гараж.", repair, 1700);
        return;
      }
      scene.querySelector(".rail-place").remove();
      instruction.textContent = "В путь!";
      scene.classList.add("rolling");
      scene.querySelector(".rail-train").outerHTML = `<svg class="rail-train crossing" viewBox="0 -22 600 236">
        <g class="rail-approach">${engine}</g>${truck}
        <path class="rail-impact" transform="translate(310 140)" d="M0-66L12-22L50-44L27-5L61 10L18 17L25 56L-7 28L-41 56L-29 13L-64-4L-22-15L-35-56L-5-29Z" fill="#ffe479" stroke="#f88b35" stroke-width="5"/>
      </svg>`;
      Audio.whistle();
      later(() => {
        scene.classList.remove("rolling");
        sign.textContent = "Пора в гараж!";
        instruction.textContent = "Почини паровоз";
        Audio.wrong();
        feedback("Ой! Паровоз столкнулся с грузовиком. Пора в гараж!", repair, 1900);
      }, 1500);
    }

    const accept = () => {
      locked = true;
      keys.inert = true;
      Speech.stop();
      Audio.correct();
      const loading = stop < 3;
      for (const wagon of scene.querySelectorAll(".rail-wagon.selected")) {
        wagon.classList.remove("selected", "loose");
        wagon.querySelector("text").textContent = "";
        if (!loading) wagon.classList.add("delivered");
      }
      instruction.textContent = loading ? "Прицепляем!" : "Доставлено!";
      if (loading) later(() => Audio.railClack(), 600);
      later(() => {
        stop++;
        if (stop === 1) this.help = railTask(area, level, resume);
        else if (stop === 3) puzzle();
        else if (stop < route.length) travel();
        else if (level < 2) breakdown();
        else {
          instruction.textContent = "Все грузы доставлены!";
          feedback("Ура! Все грузы доставлены!", complete, 1700);
        }
      }, 1550);
    };

    function press(key) {
      if (locked) return;
      keys.querySelector(".forest-hint")?.classList.remove("forest-hint");
      if (key.textContent !== code[digit]) {
        Audio.wrong();
        key.classList.add("shake");
        later(() => key.classList.remove("shake"), 410);
        hint();
        return;
      }
      slots.children[digit++].className = "entered";
      if (digit === code.length) return accept();
      Audio.click();
      slots.children[digit].className = "current";
    }
    for (const key of keys.children) key.onclick = () => press(key);
    const keyboard = e => {
      if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && /^[0-9]$/.test(e.key)) {
        press(keys.children[(Number(e.key) + 9) % 10]);
      }
    };
    document.addEventListener("keydown", keyboard);
    area.addEventListener("touchend",tapButton,{passive:false});
    this.destroy = () => {
      area.removeEventListener("touchend",tapButton);
      document.removeEventListener("keydown", keyboard);
      layout.classList.remove("rail-mode");
      area.replaceChildren();
      this.help = null;
    };
    setup(0);
    travel();
  },
};
