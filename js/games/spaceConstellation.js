import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { later } from "./forest.js";

const maps = [
  { name:"домик", icon:"🏠", points:[[50,14],[84,44],[84,85],[16,85],[16,44]] },
  { name:"корона", icon:"👑", alphabet:true, points:[[11,28],[32,50],[50,15],[68,50],[89,28],[78,82],[22,82]] },
  { name:"рыбка", icon:"🐠", points:[[10,50],[31,22],[55,27],[88,73],[88,27],[55,73],[31,78]] },
  { name:"сердечко", icon:"💖", alphabet:true, points:[[50,87],[24,62],[12,39],[25,15],[50,33],[75,15],[88,39],[76,62]] },
  { name:"ракета", icon:"🚀", points:[[50,10],[68,32],[68,53],[88,70],[88,90],[63,76],[37,76],[12,90],[12,70],[32,53],[32,32]] },
  { name:"бабочка", icon:"🦋", points:[[50,35],[27,12],[10,25],[16,49],[32,55],[19,82],[39,88],[50,67],[61,88],[81,82],[68,55],[84,49],[90,25],[73,12]] },
];
const alphabet = "АБВГДЕЁЖ";
const voices = ["а","бэ","вэ","гэ","дэ","е","ё","жэ"];

export const SpaceConstellationGame = {
  start(area, complete) {
    area.parentElement.classList.add("orbit-mode");
    const prompt = document.getElementById("game-instruction");
    document.getElementById("game-character").textContent = "✨";
    let round = 0;
    const startRound = () => {
      const { points, alphabet: abc, name, icon } = maps[round];
      const labels = points.map((_,i) => abc ? alphabet[i] : String(i+1));
      let step = 0;
      const clue = () => abc ? `Найди букву ${voices[step]}!` :
        `Найди число ${Speech.numberWord(step+1).toLowerCase()}!`;
      const update = () => {
        prompt.textContent = `${round+1}/${maps.length} · Соедини звёзды · ${labels[step]}`;
      };
      update();
      area.innerHTML = `<div class="starmap" style="--size:${points.length > 10 ? 16 : 20}">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline fill="none" stroke="#ffe985" stroke-width="1.5" stroke-linejoin="round"/>
        </svg>
      </div>`;
      const field = area.firstElementChild;
      const path = field.querySelector("polyline");
      const buttons = points.map(([x,y],i) => {
        const btn = document.createElement("button");
        btn.className = "sky-star";
        btn.style.left = x + "%";
        btn.style.top = y + "%";
        btn.textContent = labels[i];
        field.append(btn);
        btn.onclick = () => {
          if (step !== i) {
            Audio.wrong();
            btn.classList.add("shake");
            later(() => btn.classList.remove("shake"), 430);
            Speech.say(clue());
            return;
          }
          Audio.correct();
          btn.disabled = true;
          btn.className = "sky-star lit";
          const line = points.slice(0, ++step);
          if (step === points.length) line.push(points[0]);
          path.setAttribute("points", line.join(" "));
          if (step < points.length) {
            update();
            if (abc) Speech.say(clue());
            return;
          }
          field.classList.add("revealed");
          prompt.textContent = `${icon} Смотри, это ${name}!`;
          Speech.say(`Смотри, это ${name}!`);
          later(() => ++round === maps.length ? complete() : startRound(), 2600);
        };
        return btn;
      });
      this.help = () => {
        const btn = buttons[step];
        if (!btn) return;
        btn.classList.add("orbit-hint");
        later(() => btn.classList.remove("orbit-hint"), 1700);
        Speech.say(clue());
      };
      Speech.say(abc ? "Соедини звёзды по алфавиту. Начни с буквы А!" :
        "Соедини звёзды по порядку. Начни с единицы!");
    };
    this.destroy = () => {
      area.parentElement.classList.remove("orbit-mode");
      area.replaceChildren();
      this.help = null;
    };
    startRound();
  },
};
