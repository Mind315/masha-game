import { Speech } from "../speech.js";
import { Audio } from "../audio.js";
import { Progress } from "../progress.js";
import { feedback, later, clearForest } from "./forest.js";

const instructions = "Выбери место и нажми на деталь. Или перетащи её пальчиком!";

// Shared cubic curves, traversed in reverse on the opposite piece.
// A fixed seed keeps the cuts identical when a saved puzzle is reopened.
export function cuts({cols, rows, id}) {
  let seed = 375 + Number(id.split("-")[1]);
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const w = 1000 / cols, h = 700 / rows;
  const grid = Array.from({length: rows+1}, (_, r) =>
    Array.from({length: cols+1}, (_, c) => [
      w * (c + (c && c < cols ? (random()-.5)*.16 : 0)),
      h * (r + (r && r < rows ? (random()-.5)*.16 : 0)),
    ]));
  function edge(a, b, flat) {
    if (flat) return reverse => "L" + (reverse ? a : b);
    const mid = .42 + random() * .16;
    const depth = (.19 + random() * .07) * Math.min(w,h) * (random()<.5 ? 1 : -1);
    const dx = b[0]-a[0], dy = b[1]-a[1];
    const length = Math.hypot(dx,dy);
    const bend = random()-.5;
    const point = (t,n) => [
      a[0]+dx*t-dy/length*depth*n,
      a[1]+dy*t+dx/length*depth*n,
    ];
    const width = Math.min(w,h)/length;
    const tab = (x,y) => point(mid + x * width, y);
    const curve = [a, point(.15,bend), tab(-.04,-.26), tab(-.095,.22),
      tab(-.26,1.28), tab(.26,1.28), tab(.095,.22),
      tab(.04,-.26), point(.85,-bend), b];
    return reverse => "C" + (reverse ? curve.slice().reverse() : curve).slice(1).join(" ");
  }
  const across = grid.map((row,r) => row.slice(1).map((b,c) =>
    edge(row[c], b, r===0 || r===rows)));
  const down = grid.slice(1).map((row,r) => row.map((b,c) =>
    edge(grid[r][c], b, c===0 || c===cols)));
  return Array.from({length: rows*cols}, (_, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    return "M" + grid[r][c] + across[r][c]() + down[r][c+1]() +
      across[r+1][c](true) + down[r][c](true) + "Z";
  });
}

export function startJigsaw(area, picture, back, complete) {
  const {id, title, src, cols, rows} = picture;
  const paths = cuts(picture);
  const draft = Progress.getState().puzzleDrafts[id];
  const placed = new Set(draft?.placed);
  const order = draft?.order || paths.map((_,i) => i);
  if (!draft) {
    for (let i=order.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [order[i],order[j]] = [order[j],order[i]];
    }
  }
  let selected = null, drag = null, misses = 0, hint = null;
  const prompt = document.getElementById("game-instruction");
  prompt.textContent = "Выбери место или перетащи деталь";
  area.innerHTML = `
    <div class="jigsaw">
      <div class="jigsaw-bar">
        <button class="jigsaw-back">← Картинки</button>
        <span>${title}</span>
        <b aria-live="polite"></b>
      </div>
      <div class="jigsaw-play">
        <svg class="jigsaw-board" viewBox="0 0 1000 700" aria-label="${title}">
          <defs>
            <pattern id="jigsaw-paint" patternUnits="userSpaceOnUse" width="1000" height="700">
              <image href="${src}" width="1000" height="700"/>
            </pattern>
          </defs>
          <rect width="1000" height="700" fill="url(#jigsaw-paint)" opacity=".29"/>
          ${paths.map((d,i)=>`<path id="cut-${i}" d="${d}" class="jigsaw-slot" role="button"
             aria-label="Место ${i+1}" tabindex="0"/>`).join("")}
        </svg>
        <div class="jigsaw-tray" style="--cols:${cols};--rows:${rows}"></div>
      </div>
    </div>`;
  const game = area.firstElementChild;
  const board = game.querySelector(".jigsaw-board");
  const slots = [...board.querySelectorAll(".jigsaw-slot")];
  const tray = game.querySelector(".jigsaw-tray");
  const buttons = [];
  const score = game.querySelector("b");

  function update() {
    score.textContent = `${placed.size} / ${paths.length}`;
  }
  function select(i) {
    if (selected !== null) slots[selected].classList.remove("chosen");
    selected = i;
    if (i !== null) slots[i].classList.add("chosen");
  }
  function suggest(i) {
    if (hint !== null) {
      slots[hint].classList.remove("suggested");
      buttons[hint].classList.remove("suggested");
    }
    hint = i;
    if (hint != null) {
      slots[i].classList.add("suggested");
      buttons[i].classList.add("suggested");
    }
  }
  function mark(i) {
    slots[i].classList.add("placed");
    slots[i].setAttribute("tabindex","-1");
    slots[i].setAttribute("aria-disabled","true");
    buttons[i].disabled = true;
  }
  function tryPiece(i, matches) {
    if (placed.has(i)) return;
    if (!matches) {
      Audio.wrong();
      buttons[i].classList.add("shake");
      later(() => buttons[i].classList.remove("shake"), 430);
      if (++misses >= 2) suggest(selected ?? i);
      return;
    }
    misses = 0;
    select(null);
    suggest(null);
    Speech.stop();
    Audio.correct();
    placed.add(i);
    mark(i);
    update();
    if (placed.size === paths.length) {
      game.classList.add("finished");
      prompt.textContent = "Ура! Картинка собрана!";
      Progress.savePuzzle(id, {done: true});
      feedback(prompt.textContent, complete, 1600);
    } else {
      Progress.savePuzzle(id, {placed: [...placed], order, done: draft?.done});
    }
  }
  function chooseSlot(i) {
    if (drag || placed.has(i)) return;
    suggest(null);
    select(i);
    Audio.click();
  }
  function tap(i) {
    if (selected !== null) tryPiece(i, selected === i);
    else {
      suggest(i);
      Speech.say("Нажми на кусочек картинки.");
    }
  }

  function move(e) {
    if (!drag || drag.pointer !== e.pointerId) return;
    const {i, startX, startY} = drag;
    const x = e.clientX, y = e.clientY;
    if (!drag.ghost && Math.hypot(x-startX,y-startY)<6) return;
    const slot = slots[i];
    const rect = slot.getBoundingClientRect();
    if (!drag.ghost) {
      select(null);
      suggest(null);
      buttons[i].classList.add("moving");
      drag.ghost = buttons[i].firstElementChild.cloneNode(true);
      drag.ghost.classList.add("jigsaw-ghost");
      document.body.append(drag.ghost);
    }
    const cx = rect.left+rect.width/2, cy = rect.top+rect.height/2;
    const p = new DOMPoint(x,y).matrixTransform(slot.getScreenCTM().inverse());
    drag.matches = slot.isPointInFill(p) || Math.hypot(x-cx,y-cy) < Math.max(21,Math.min(rect.width,rect.height)*.38);
    slot.classList.toggle("near",drag.matches);
    const ghost = drag.ghost;
    ghost.style.width = rect.width + "px";
    ghost.style.height = rect.height + "px";
    ghost.style.left = (drag.matches ? cx : x) + "px";
    ghost.style.top = (drag.matches ? cy : y) + "px";
  }
  function cancel() {
    if (!drag) return;
    const {i,ghost,pointer} = drag;
    drag = null;
    ghost?.remove();
    buttons[i].classList.remove("moving");
    slots[i].classList.remove("near");
    if (buttons[i].hasPointerCapture(pointer)) buttons[i].releasePointerCapture(pointer);
  }
  function release(e) {
    if (drag?.pointer !== e.pointerId) return;
    if (e.type === "pointerup") move(e);
    const {i,ghost,matches} = drag;
    cancel();
    if (e.type !== "pointerup") return;
    if (ghost) tryPiece(i, matches);
    else tap(i);
  }

  for (const i of order) {
    const slot = slots[i];
    slot.onclick = () => chooseSlot(i);
    slot.onkeydown = e => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        chooseSlot(i);
      }
    };
    const {x,y,width,height} = slot.getBBox();
    const button = document.createElement("button");
    buttons[i] = button;
    button.dataset.piece = i;
    button.type = "button";
    button.setAttribute("aria-label", "Деталь " + (i+1));
    button.innerHTML = `<svg viewBox="${x} ${y} ${width} ${height}" aria-hidden="true">
      <path d="${paths[i]}" fill="url(#jigsaw-paint)" stroke="#214c60" stroke-width="3"/>
    </svg>`;
    button.onpointerdown = e => {
      if (drag || e.button !== 0 || placed.has(i)) return;
      button.setPointerCapture(e.pointerId);
      drag = {i, pointer:e.pointerId, startX:e.clientX, startY:e.clientY};
      Audio.click();
    };
    button.onpointermove = move;
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = release;
    button.onclick = e => { if (e.detail === 0 && !drag) tap(i); };
    tray.append(button);
    if (placed.has(i)) mark(i);
  }
  game.querySelector(".jigsaw-back").onclick = back;
  update();
  Speech.say(instructions);
  return {
    help() {
      if (placed.size === paths.length) return;
      suggest(drag?.i ?? selected ?? order.find(i => !placed.has(i)));
      Speech.say(instructions);
    },
    destroy() {
      cancel();
      clearForest();
    },
  };
}
