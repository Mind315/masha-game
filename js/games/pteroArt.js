import {dot, path, group, line, repeat} from "./jigsawArt.js";

const icon=body=>`<svg viewBox="0 0 160 160" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ink="var(--outline)", shade="var(--shade)", skin="var(--skin)";
const outline=(d,fill,c=ink,w=7)=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;

export function ptero(id) {
  const coat="url(#"+id+")";
  const wing=(x,y,k,far)=>group(x,y,k,`<g class="ptero-wing ${far?"back":"front"}">
    ${outline("M12 14Q-39-105-134-146Q-231-188-317-105Q-221-97-222-26Q-138-45-131 30Q-73 6-16 46Z",far?shade:coat)}
    ${path("M-12 17Q-96-122-165-126Q-115-67-131 22Q-71-10-12 17M-177-126Q-231-139-275-111Q-212-91-214-36Q-154-55-148-27Q-143-89-177-126","#ffbc76")}
    ${line("M-14-51Q-113-207-259-136","#fff8",9)}
  </g>`);
  return `<svg viewBox="0 0 620 480" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <defs><linearGradient id="${id}" x2=".12" y2="1">
      <stop stop-color="var(--glow)"/><stop offset=".52" stop-color="${skin}"/><stop offset="1" stop-color="${shade}"/>
    </linearGradient></defs>
    ${wing(366,264,.87,true)}
    ${[0,1].map(i=>group(205+i*68,355,1,outline("M0 0L-61 25Q-88 30-73 49L-45 54Q-43 69-22 60L43 22Z","#ffac34"))).join("")}
    ${outline("M391 166C397 329 178 239 134 335Q236 454 394 351Q447 302 432 202Z",coat)}
    ${path("M424 205Q444 370 204 378Q397 433 432 266Z","#ffe2ac")}
    ${[0,1,2].map(i=>dot(300+i*31,330-i*16,10-i,shade)).join("")}
    <g class="rex-head">
      ${outline("M355 127Q262 56 184 36Q156 115 308 195C334 281 473 242 489 165C514 46 380 36 355 127Z",coat)}
      ${path("M200 59Q219 114 319 157Q271 92 200 59","#ffd88c")}
      ${outline("M432 175Q467 149 493 160L606 222Q476 281 420 203Z","#ffb33b")}
      ${path("M432 206Q493 223 593 221Q509 251 458 229Z","#ff8333")}
      ${line("M428 199Q464 227 601 220",ink,6)+dot(482,181,6,ink)}
      <g class="rex-eye">
        ${dot(393,151,49,ink)+dot(393,151,43,"white")+dot(405,154,32,"#296279")+dot(408,150,26,"#212541")+dot(397,136,11,"white")+dot(419,161,5,"white")}
      </g>
      <g class="rex-lid">${line("M359 148Q393 181 426 147",ink,10)}</g>
      ${line("M347 103Q365 84 393 86",ink,7)}
      <ellipse cx="357" cy="205" rx="26" ry="12" fill="#ff9e95"/>
    </g>
    ${wing(327,285,.96,false)}
  </svg>`;
}
const cloud=outline("M34 110C-5 108 1 50 42 57C49 5 107 7 115 47C161 43 169 111 127 110Z","#d9e8ff","#5275ae");
export const skyItems={
  star:icon(outline("M80 9L101 53 151 61 115 96 124 146 80 122 36 146 45 96 9 61 59 53Z","#ffdb37","#c76821")+
    line("M39 74L67 69 82 40","white",9)),
  storm:icon(cloud+outline("M77 80L50 124 77 120 64 154 116 102 89 106 103 80Z","#ffda33","#604686",5)),
  balloon:icon(line("M80 92Q64 123 88 149","#603c68",5)+
    outline("M80 112C-9 94 32 2 80 9C150 0 151 91 80 112Z","#ff5d70","#9c2c56")+
    line("M47 57Q45 33 68 27","white",9)+path("M80 99L99 122H61Z","#ae2c50")),
  kite:icon(line("M69 121Q89 159 131 131","#5a398d",6)+
    outline("M20 50L83 9 143 57 70 129Z","#af64e4","#542b8f")+path("M83 14L74 57 29 50Z M74 57L134 58 72 120Z","#ffcb35")),
  wind:icon(line("M16 62H98C156 62 119 2 90 33M44 85H126C159 84 150 45 136 47M20 109H89C147 109 116 166 82 136","#3566ae",15)+
    line("M16 62H98C156 62 119 2 90 33M44 85H126C159 84 150 45 136 47M20 109H89C147 109 116 166 82 136","white",7)),
};
export const skyline=`<div class="ptero-sky">
  ${repeat(7,i=>`<span style="left:${(i*41)%100}%;top:${14+i%4*18}%;animation-delay:-${i*3}s">${icon(cloud)}</span>`)}
  <svg viewBox="0 0 1200 300" preserveAspectRatio="none">
    ${repeat(6,i=>group(i*239-180,40+(i%3)*49,1,
      path("M0 300L197 0 429 300Z",i%2?"#6899c3":"#6683ac")+
      path("M121 115L197 0 292 122 218 74 190 104 172 78Z","#fff9ed")))}
    ${path("M0 230Q261 118 564 246T1200 181V300H0Z","#509674")}
  </svg>
</div>`;
