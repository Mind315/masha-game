import { Speech } from "../speech.js";
import { Audio } from "../audio.js";

let session = 0;
const timers = new Set();

export function later(fn, ms) {
  const id = setTimeout(() => {
    timers.delete(id);
    fn();
  }, ms);
  timers.add(id);
}

export function clearForest() {
  session++;
  timers.forEach(id => clearTimeout(id));
  timers.clear();
}

// Keep feedback visible even with voice off. A cancelled or stalled voice
// must never hold the next round, or advance a game after leaving it.
export function feedback(text, next, minimum = 800) {
  const started = session;
  let spoken = false;
  let ready = false;
  let finished = false;
  function advance() {
    if (started !== session || finished || !ready || !spoken) return;
    finished = true;
    next();
  }
  Speech.say(text).then(() => {
    spoken = true;
    advance();
  });
  later(() => { ready = true; advance(); }, minimum);
  later(() => { spoken = true; advance(); }, 6000);
}

export function highlight(button) {
  if (!button) return;
  button.classList.add("forest-hint");
  later(() => button.classList.remove("forest-hint"), 1600);
}

export function fieldGrid(field, count, layout) {
  field.classList.add("forest-grid");
  const cols = layout?.cols ?? Math.min(count, Math.ceil(Math.sqrt(count * 1.65)));
  const narrow = layout?.narrow ?? Math.ceil(Math.sqrt(count * .72));
  field.style.setProperty("--cols", cols);
  field.style.setProperty("--rows", Math.ceil(count / cols));
  field.style.setProperty("--narrow", narrow);
  field.style.setProperty("--tall", Math.ceil(count / narrow));
}

export function keypad(input, locked, keys = "1234567890⌫") {
  const pad = document.createElement("div");
  pad.className = "forest-keys";
  if (!keys.includes("⌫")) pad.classList.add("forest-keys--letters");
  for (const digit of keys) {
    const key = document.createElement("button");
    key.type = "button";
    key.textContent = digit;
    if (digit === "⌫") key.setAttribute("aria-label", "Стереть цифру");
    key.addEventListener("click", () => {
      if (locked()) return;
      input.focus({ preventScroll: true });
      input.value = digit === "⌫" ? input.value.slice(0, -1) : (input.value + digit).slice(0, 2);
      input.dispatchEvent(new Event("input"));
      if (!locked()) Audio.click();
    });
    pad.append(key);
  }
  input.after(pad);
  input.focus({ preventScroll: true });
}
