import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

const RANGES = [[0, 10], [10, 20], [0, 20]];
const LETTERS = { А: "а", Б: "бэ", В: "вэ", Г: "гэ", Д: "дэ", Е: "е" };

function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

class TrainGame {
  constructor(rounds, instruction) {
    this.rounds = rounds;
    this.instruction = instruction;
  }

  start(area, finish) {
    const { rounds, instruction } = this;
    let timer;
    let repeat;
    area.parentElement.classList.add("train-mode");
    area.innerHTML = `
      <div class="train-board">
        <div class="train-round"></div>
        <button class="train-target" aria-live="polite" disabled></button>
      </div>
      <div class="train-track"></div>
      <div class="train-line"></div>`;
    const round = area.querySelector(".train-round");
    const target = area.querySelector(".train-target");
    const line = area.querySelector(".train-line");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let trip = 0;
    let pending;
    let ready = false;
    let misses = 0;

    function ask() {
      const value = pending[0];
      misses = 0;
      ready = true;
      target.disabled = false;
      target.textContent = value;
      const phrase = instruction(value);
      target.setAttribute("aria-label", `${phrase} Повторить`);
      repeat = () => Speech.say(phrase);
      repeat();
    }

    function depart() {
      line.className = "train-line departing";
      Audio.whoosh();
      trip++;
      timer = setTimeout(trip === rounds.length ? finish : arrive, reduced ? 100 : 1050);
    }

    function choose(button, value) {
      if (!ready || button.disabled) return;
      if (value !== pending[0]) {
        Audio.wrong();
        if (!reduced) button.animate(
          [{ translate: "-4px" }, { translate: "4px" }, { translate: "0" }],
          { duration: 160, iterations: 2 }
        );
        if (++misses >= 2) line.querySelector(`[data-value="${pending[0]}"]`).classList.add("hint");
        repeat();
        return;
      }
      ready = false;
      repeat = null;
      Speech.stop();
      Audio.correct();
      button.disabled = true;
      button.classList.remove("hint");
      button.textContent = "★";
      target.disabled = true;
      target.textContent = "✓";
      pending.shift();
      timer = setTimeout(pending.length ? ask : depart, 650);
    }

    function arrive() {
      const values = shuffle(rounds[trip]).slice(0, 6);
      pending = shuffle(values);
      round.textContent = `Паровозик ${trip + 1} из ${rounds.length}`;
      target.textContent = "";
      target.removeAttribute("aria-label");
      line.innerHTML = '<img src="assets/engine.svg" alt="">';
      for (const value of values) {
        const button = document.createElement("button");
        button.className = "train-car";
        button.dataset.value = value;
        button.textContent = value;
        button.onclick = () => choose(button, value);
        line.append(button);
      }
      line.className = "train-line arriving";
      timer = setTimeout(ask, reduced ? 100 : 1250);
    }

    this.help = target.onclick = () => repeat?.();
    this.destroy = () => {
      clearTimeout(timer);
      repeat = null;
      area.parentElement.classList.remove("train-mode");
      area.replaceChildren();
    };
    arrive();
  }
}

export const FarmTrainGame = new TrainGame(
  RANGES.map(([min, max]) => Array.from({ length: max - min + 1 }, (_, i) => min + i)),
  (n) => `Найди число ${n === 0 ? "ноль" : Speech.numberWord(n).toLowerCase()}!`
);

export const FarmLetterTrainGame = new TrainGame(
  Array(3).fill(Object.keys(LETTERS)),
  (letter) => `Найди букву ${LETTERS[letter]}!`
);
