import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { feedback, later } from "./forest.js";
import { shuffle } from "./forestObjects.js";

const letters = { А:"а", О:"о", У:"у", И:"и", М:"эм", С:"эс", К:"ка", Т:"тэ", П:"пэ", Р:"эр", Л:"эль", В:"вэ", Д:"дэ", Н:"эн" };
const pictures = { КОТ:"🐱", ДОМ:"🏠", СОК:"🧃", МАК:"🌺", РАК:"🦞", КИТ:"🐳", ЛУНА:"🌙", ЛИСА:"🦊", РУКА:"✋" };
const colors = ["#fc605c","#48bbff","#ffc23d","#40dba4","#c891ff","#ff8dae"];

function rocket(letter, color) {
  return `<svg viewBox="0 0 120 178" aria-hidden="true" fill="${color}" stroke="#142342" stroke-width="3" stroke-linejoin="round">
    <g class="jet"><path d="M37 128Q38 151 60 175Q82 151 83 128Z" fill="#ff8646"/>
    <path d="M47 132Q45 143 60 161Q75 143 73 132Z" fill="#ffe988" stroke="none"/></g>
    <path d="M25 86Q2 97 4 141L36 122H84L116 141Q118 97 95 86"/>
    <path d="M40 118H80L85 134H35Z" fill="#93b9dc"/>
    <path d="M60 4Q10 35 26 121H94Q110 35 60 4Z" fill="#effaff"/>
    <path d="M60 4Q42 15 33 35Q60 28 87 35Q78 15 60 4Z"/>
    <path d="M25 110H95L94 121H26Z"/>
    <circle cx="60" cy="72" r="32"/><circle cx="60" cy="72" r="26" fill="white" stroke="none"/>
    <text x="60" y="86" fill="#152749" stroke="none" text-anchor="middle" font-size="40" font-weight="900">${letter}</text>
  </svg>`;
}

export const SpaceRocketsGame = {
  start(area, complete) {
    area.parentElement.classList.add("orbit-mode");
    const prompt = document.getElementById("game-instruction");
    document.getElementById("game-character").textContent = "🚀";
    const words = shuffle(Object.keys(pictures).filter(w => w.length === 3));
    const missions = [
      ...shuffle(Object.keys(letters)).slice(0, 3).map(word => ({ word, mode:"letter" })),
      ...words.slice(0, 3).map(word => ({ word, mode:"first" })),
      ...[words[3], words[4], shuffle(["ЛУНА","ЛИСА","РУКА"])[0]].map(word => ({ word, mode:"word" })),
    ];
    let round = 0;
    const startRound = () => {
      const { word, mode } = missions[round];
      const goal = mode === "word" ? word : word[0];
      const name = word.toLowerCase();
      const others = shuffle(Object.keys(letters).filter(l => !word.includes(l)));
      const options = shuffle([...goal, ...others.slice(0, 4 + Math.floor(round / 3) - goal.length)]);
      const paints = shuffle(colors);
      let step = 0;
      let busy = false;
      const clue = () => `Найди букву ${letters[goal[step]]}!`;
      const title = mode === "letter" ? `Найди букву ${word}!` :
        mode === "first" ? `С какой буквы начинается слово «${name}»?` : `Собери слово «${name}»!`;
      prompt.textContent = `${round+1}/${missions.length} · ${mode === "first" ? "С какой буквы начинается слово?" : title}`;
      area.innerHTML = `<div class="launch">
        <div class="cargo"><span>${pictures[word] || "🪐"}</span>
          ${[...word].map((l,i) => `<b>${mode === "first" && !i ? "?" : l}</b>`).join("")}
        </div><div class="hangar"></div></div>`;
      const slots = area.querySelectorAll(".cargo b");
      slots[0].className = "next";
      const hangar = area.querySelector(".hangar");
      hangar.style.setProperty("--count", options.length);
      const buttons = new Map();
      options.forEach((letter,i) => {
        const btn = document.createElement("button");
        btn.className = "orbiter";
        btn.setAttribute("aria-label", "Буква " + letter);
        btn.innerHTML = rocket(letter, paints[i]);
        buttons.set(letter, btn);
        hangar.append(btn);
        btn.onclick = () => {
          if (busy) return;
          if (letter !== goal[step]) {
            Audio.wrong();
            btn.classList.add("shake");
            later(() => btn.classList.remove("shake"), 430);
            Speech.say(clue());
            return;
          }
          Audio.correct();
          btn.disabled = true;
          btn.className = "orbiter launched";
          slots[step].textContent = letter;
          slots[step++].className = "sent";
          if (step < goal.length) {
            slots[step].className = "next";
            Speech.say(clue());
            return;
          }
          busy = true;
          const praise = mode === "word" ? `Получилось слово «${name}»!` : `Буква ${letters[letter]}! Ракета взлетает!`;
          feedback(praise, () => ++round === missions.length ? complete() : startRound(), 1450);
        };
      });
      this.help = () => {
        if (busy) return;
        const btn = buttons.get(goal[step]);
        btn.classList.add("orbit-hint");
        later(() => btn.classList.remove("orbit-hint"), 1700);
        Speech.say(clue());
      };
      Speech.say(mode === "letter" ? clue() : mode === "first" ? title : "Запусти ракеты по порядку. " + title);
    };
    this.destroy = () => {
      area.parentElement.classList.remove("orbit-mode");
      area.replaceChildren();
      this.help = null;
    };
    startRound();
  },
};
