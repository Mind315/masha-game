import { categories, pictures, paints } from "./paintPictures.js";
import { Progress } from "../progress.js";
import { Audio } from "../audio.js";
import { Speech } from "../speech.js";

const instructions = "Выбери краску и нажми туда, где хочешь раскрасить.";
const levels = [["Все",0,40],["15–20",15,20],["21–30",21,30],["31–40",31,40]];
function pictureSVG(pic,fills) {
  const paths = pic.body.replace(/data-zone="(\d+)"/g,(attr,i)=>
    attr+' fill="'+(paints[fills[i]]?.[1] || "#fff")+'"');
  return `<svg viewBox="0 0 800 640" stroke="#293453" stroke-width="6" stroke-linecap="round"
    stroke-linejoin="round" aria-label="${pic.name}">${paths}</svg>`;
}
const filled = fills=>fills.filter(n=>n!=null).length;
export function openPaint(exit,celebrate) {
  const content = document.getElementById("art-content");
  const title = document.getElementById("art-title");
  const back = document.getElementById("art-back");
  const score = document.getElementById("art-stars-label");
  const help = document.getElementById("art-help");
  let category = -1, level = 0, scroll = 0, color = 0;
  const draft = pic=>Progress.getState().puzzleDrafts[pic.id] || [];
  function gallery() {
    title.textContent = "Рисунки";
    score.textContent = "⭐ "+pictures.filter(pic=>Progress.isComplete(pic.id)).length+" / "+pictures.length;
    content.innerHTML = `<div class="art-filters">
      <select aria-label="Тема"><option value="-1">Все темы</option>
      ${categories.map((name,i)=>`<option value="${i}">${name}</option>`).join("")}</select>
      ${levels.map(([label],i)=>`<button data-level="${i}" aria-pressed="${level===i}">${label}</button>`).join("")}
    </div><div class="art-gallery"></div>`;
    const list = content.querySelector(".art-gallery");
    const select = content.querySelector("select");
    select.value = category;
    function cards() {
      const [,min,max] = levels[level];
      const shown = pictures.filter(pic=>(category<0 || pic.category===category) && pic.count>=min && pic.count<=max)
        .sort((a,b)=>a.count-b.count);
      list.innerHTML = shown.map(pic=>{
        const saved = draft(pic);
        const count = filled(saved);
        const badge = count===pic.count ? "⭐" : count ? count+" / "+pic.count : pic.count;
        return `<button class="art-card" data-id="${pic.id}">
          ${pictureSVG(pic,count?saved:pic.colors)}
          <span>${pic.name}</span><b>${badge}</b></button>`;
      }).join("") || '<button class="art-all">Показать все рисунки</button>';
      list.scrollTop = scroll;
    }
    function resetFilter() {
      scroll = 0;
      category = +select.value;
      content.querySelectorAll("[data-level]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.level===level));
      cards();
    }
    select.onchange = resetFilter;
    content.querySelector(".art-filters").onclick = e=>{
      if(!e.target.hasAttribute("data-level")) return;
      level = +e.target.dataset.level;
      resetFilter();
    };
    list.onclick = e=>{
      if(e.target.closest(".art-all")) {
        select.value=-1;
        level=0;
        resetFilter();
        return;
      }
      const card = e.target.closest(".art-card");
      if(!card) return;
      scroll = list.scrollTop;
      Audio.click();
      paint(pictures.find(pic=>pic.id===card.dataset.id));
    };
    cards();
    back.onclick = ()=>{content.replaceChildren(); exit();};
    help.onclick = ()=>Speech.say("Выбери картинку!");
    help.onclick();
  }

  function paint(pic) {
    title.textContent = pic.name;
    let fills = [...draft(pic)];
    const history = [];
    if(color===null) color=0;
    content.innerHTML = `<div class="art-work">
      <div class="art-paper"><div>${pictureSVG(pic,fills)}</div></div>
      <aside class="art-panel">
        <div class="art-colors">${paints.map(([name,hex],i)=>`<button aria-label="${name}" data-color="${i}" style="background:${hex}"></button>`).join("")}</div>
        <div class="art-tools">
          <button data-erase aria-label="Ластик"><svg viewBox="0 0 60 60" width="70%" aria-hidden="true"><path d="M5 38L37 6L55 24L27 52H19Z" fill="#ff86a9" stroke="#314566" stroke-width="4"/><path d="M5 38L18 25L36 43L27 52H19Z" fill="white" stroke="#314566" stroke-width="4"/></svg></button>
          <button data-undo aria-label="Отменить">↶</button>
          <button data-zoom aria-label="Увеличить">＋</button>
          <button data-clear aria-label="Очистить рисунок">🗑️</button>
        </div>
      </aside>
      <dialog class="art-confirm">Очистить рисунок?
        <form method="dialog"><button value="no">Назад</button><button value="yes">Очистить</button></form>
      </dialog>
    </div>`;
    const paper = content.querySelector(".art-paper");
    const zones = [...paper.querySelectorAll("[data-zone]")];
    const undo = content.querySelector("[data-undo]");
    const clear = content.querySelector("[data-clear]");
    const dialog = content.querySelector("dialog");
    function pick(n) {
      color=n;
      content.querySelectorAll("[data-color],[data-erase]").forEach(b=>{
        b.setAttribute("aria-pressed",color===(b.hasAttribute("data-erase")?null:+b.dataset.color));
      });
    }
    function update(save=false) {
      const count = filled(fills);
      const done = count===pic.count;
      score.textContent = (done?"⭐ ":"")+count+" / "+pic.count;
      undo.disabled = !history.length;
      clear.disabled = !count;
      if(save) {
        if(done && !Progress.isComplete(pic.id)) {
          Speech.stop();
          Audio.star();
          celebrate();
          Speech.say("Ура! Получай звёздочку!");
        }
        Progress.savePainting(pic.id,fills,done);
      }
    }
    function remember() {
      if(history.length===100) history.shift();
      history.push([...fills]);
    }
    function restore(values) {
      fills=values;
      zones.forEach((zone,i)=>zone.setAttribute("fill",paints[fills[i]]?.[1] || "#fff"));
      update(true);
    }
    paper.onclick = e=>{
      const zone = e.target.closest("[data-zone]");
      if(!zone) return;
      const i=+zone.dataset.zone;
      if((fills[i]??null)===color) return;
      remember();
      fills[i]=color;
      zone.setAttribute("fill",paints[color]?.[1] || "#fff");
      zone.animate([{opacity:.55},{opacity:1}],160);
      Audio.click();
      update(true);
    };
    content.querySelector(".art-panel").onclick = e=>{
      const btn=e.target.closest("button");
      if(!btn) return;
      Audio.click();
      if(btn.hasAttribute("data-color")) pick(+btn.dataset.color);
      if(btn.hasAttribute("data-erase")) pick(null);
      if(btn===undo && history.length) restore(history.pop());
      if(btn===clear) { dialog.returnValue=""; dialog.showModal(); }
      if(btn.hasAttribute("data-zoom")) {
        const zoom = paper.classList.toggle("zoom");
        btn.textContent=zoom?"−":"＋";
        btn.setAttribute("aria-label",zoom?"Уменьшить":"Увеличить");
        paper.scrollTo((paper.scrollWidth-paper.clientWidth)/2,(paper.scrollHeight-paper.clientHeight)/2);
      }
    };
    dialog.onclose = ()=>{
      if(dialog.returnValue!=="yes") return;
      remember();
      restore([]);
    };
    pick(color);
    update();
    Speech.say(instructions);
    back.onclick = gallery;
    help.onclick = ()=>{
      Speech.say(instructions);
      const i = zones.findIndex((_,n)=>fills[n]==null);
      if(i<0) return;
      zones[i].scrollIntoView({block:"nearest",inline:"nearest"});
      zones[i].animate([{fill:"#fff"},{fill:"#ffda42"},{fill:"#fff"}],{duration:900,iterations:2});
    };
  }
  gallery();
}
