import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Round builders return the answer first. Shuffle only for display.
export class SeaChoices {
  constructor({ icon, buttonClass, rounds, describe, draw, milestones }) {
    Object.assign(this, { icon, buttonClass, rounds, describe, draw, milestones });
  }

  start(area, complete) {
    const { icon, buttonClass, describe, draw, milestones } = this;
    const rounds = this.rounds();
    const layout = area.parentElement;
    layout.classList.add("sea-choices-mode");
    const prompt = document.getElementById("game-instruction");
    document.getElementById("game-character").textContent = icon;
    let round = 0;
    let locked = false;
    let speechId = 0;
    let nextTimer;
    let hintTimer;
    let retryTimer;

    const startRound = () => {
      locked = false;
      const choices = rounds[round];
      const target = choices[0];
      const parts = describe(target);
      prompt.textContent = parts.join(" ");
      area.innerHTML = `
        <div class="sea-choices">
          <div class="sea-choices__meta">Задание ${round + 1} из ${rounds.length}</div>
          <div class="sea-choices__water"></div>
        </div>`;
      const water = area.querySelector(".sea-choices__water");
      let answer;

      async function sayTask() {
        const id = ++speechId;
        await Speech.say(parts[0]);
        if (id === speechId && parts[1]) Speech.say(parts[1]);
      }

      function choose(btn, option) {
        if (locked) return;
        locked = true;
        if (option !== target) {
          Audio.wrong();
          btn.classList.add("shake");
          retryTimer = setTimeout(() => {
            btn.classList.remove("shake");
            locked = false;
          }, 420);
          return;
        }
        speechId++;
        Audio.correct();
        answer.classList.remove("sea-choice--hint");
        answer.classList.add("sea-choice--correct");
        const milestone = milestones.includes(round + 1);
        if (milestone) Speech.say("Правильно! Молодец!");
        else Speech.stop();
        nextTimer = setTimeout(() => {
          round++;
          if (round === rounds.length) complete();
          else startRound();
        }, milestone ? 4000 : 950);
      }

      shuffle(choices).forEach(option => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `sea-choice ${buttonClass}`;
        btn.setAttribute("aria-label", describe(option).join(" ").replace("Найди ", ""));
        btn.innerHTML = draw(option);
        if (option === target) answer = btn;
        btn.onclick = () => choose(btn, option);
        water.appendChild(btn);
      });

      this.help = () => {
        if (locked) return;
        sayTask();
        clearTimeout(hintTimer);
        answer.classList.add("sea-choice--hint");
        hintTimer = setTimeout(() => answer.classList.remove("sea-choice--hint"), 1700);
      };
      sayTask();
    };
    this.destroy = () => {
      speechId++;
      clearTimeout(nextTimer);
      clearTimeout(hintTimer);
      clearTimeout(retryTimer);
      layout.classList.remove("sea-choices-mode");
      area.replaceChildren();
      this.help = this.destroy = null;
    };
    startRound();
  }
}
