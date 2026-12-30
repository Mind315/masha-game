import {dot, line, path, group, repeat} from "./jigsawArt.js";

const skin="var(--skin)", dark="var(--shade)", ink="var(--outline)";
const edge=(d,c,stroke=ink,w=7)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const icon=body=>`<svg viewBox="0 0 160 160" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export function plesio(id) {
  const coat="url(#"+id+")";
  const fin=(x,y,scale,far=false)=>group(x,y,scale,`<g class="flipper ${far?"far":"near"} ${x<300?"rear":"front"}">
    ${edge("M0 0C-66 3-114 83-114 109C-112 142 30 88 41 36Q44 10 0 0Z",far?dark:coat)}
    ${line("M-81 93Q-38 50 0 31",far?skin:"var(--glow)",9)}
  </g>`);
  return `<svg viewBox="0 0 620 480" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <defs><linearGradient id="${id}" x2=".15" y2="1">
      <stop stop-color="var(--glow)"/><stop offset=".48" stop-color="${skin}"/><stop offset="1" stop-color="${dark}"/>
    </linearGradient></defs>
    ${fin(233,327,.9,true)+fin(433,310,.95,true)}
    ${edge("M25 295Q119 339 183 278C252 222 298 251 346 253C411 258 363 131 419 96L493 128C463 153 485 204 453 282C409 390 260 423 138 354Q54 351 17 314Q-1 289 25 295Z",coat)}
    ${path("M115 344C226 332 367 401 427 257Q455 192 429 110L479 133C451 207 497 319 331 374Q250 404 138 350Z","#ffedbc")}
    ${line("M440 197L467 199M437 228L461 235M427 259L451 269M407 291L430 305","#e7bd77",5)}
    ${[[152,318,7],[185,297,12],[221,280,8],[255,292,16],[295,273,9],[322,301,10],[371,276,6],[405,213,9],[409,177,6]].map(([x,y,r])=>dot(x,y,r,dark)).join("")}
    ${line("M41 315Q87 338 130 323M201 276Q237 250 274 258","#ffffff73",8)}
    ${fin(167,329,.98)+fin(357,321,1.2)}
    <g class="rex-head">
      ${edge("M355 129C325 62 397-13 485 25Q511 37 529 56C579 52 616 72 605 116C588 177 433 209 372 151Q360 145 355 129Z",coat)}
      ${path("M467 130Q549 146 601 106C596 149 513 180 439 173Q398 171 376 150Q416 162 467 130","#fff2c4")}
      ${line("M477 123Q522 160 592 113M469 130Q470 117 486 119",ink,6)}
      ${oval(577,88,7,10,ink)+oval(548,91,5,7,ink)+oval(407,138,25,11,"#ff9997")}
      ${line("M386 60Q401 43 421 43",ink,6)+line("M506 78Q522 69 544 70","#ffffffa8",7)}
      <g class="rex-eye">
        ${dot(430,92,42,ink)+dot(430,92,37,"#fff")+dot(438,93,30,"#117987")+dot(440,89,26,"#19213d")+dot(431,77,11,"white")+dot(452,97,5,"white")}
      </g>
      <g class="rex-lid">${line("M393 97Q429 123 462 91",ink,9)}</g>
    </g>
  </svg>`;
}

const kelp=repeat(3,i=>group(80,141,.9,edge("M0 0Q-43-40-21-76Q-6-88-13-122Q13-137 19-101C29-60-8-50 13-9Z",["#63d858","#b0ec52","#26c489"][i],"#086855",6),i*30-30));
export const seaItems={
  urchin:icon(repeat(14,i=>group(80,80,1,path("M-12-36L0-77 12-36Z","#442169"),i*360/14))+
    dot(80,80,52,"#492268")+dot(80,77,44,"#9951ba")+
    repeat(2,i=>dot(60+i*40,72,14,"white")+dot(62+i*40,74,8,"#331853"))+
    line("M70 95Q80 105 90 95","#401c65",6)),
  crab:icon(repeat(2,i=>group(i*160,0,i?"-1 1":1,
    line("M64 96Q21 92 27 48M61 110Q29 107 16 127M67 112Q45 125 43 141","#ac302a",12)+
    edge("M27 67Q-6 55 18 17L31 42 46 20Q66 58 27 67Z","#ff6538","#a12726",5)))+
    oval(80,98,54,38,"#a12726")+oval(80,98,49,32,"#ff693b")+
    repeat(2,i=>dot(59+i*42,67,16,"white")+dot(59+i*42,69,9,"#361c40"))+
    line("M66 100Q80 115 94 100","#852333",6)),
  fish:icon(edge("M103 79Q168 1 144 81Q164 153 103 91Z","#ff9c22","#994027")+
    edge("M48 51Q84-7 108 64L95 122Q57 157 47 106Z","#ff723c","#994027")+
    edge("M10 80Q36 11 109 64L126 81Q58 157 10 80Z","#ffb822","#994027")+
    path("M58 44Q39 78 57 118L79 115Q59 80 81 53Z","#fff7da")+
    dot(36,74,14,"white")+dot(34,75,9,"#1d2244")+dot(31,72,3,"white")+
    line("M24 91Q31 98 39 92","#93371d",5)),
  log:icon(group(80,80,1,
    edge("M-58-32H5L13-58 34-51 26-32H54Q79 0 54 32H-58Q-82 0-58-32Z","#ac602e","#67341d")+
    line("M-51-13L15-13M-32 10L20 10","#efaa50",8)+oval(51,0,21,32,"#67341d")+oval(51,0,16,26,"#ffd583")+oval(51,0,8,15,"#a85d26"),-19)),
  jelly:icon(repeat(4,i=>group(38+i*28,88,1,line("M0 0C-23 23 23 41 0 59","#833898",13)+line("M0 0C-23 23 23 41 0 59","#ffaff9",7)))+
    edge("M14 79C18-15 145-16 146 79Q139 112 107 89Q78 116 52 89Q16 108 14 79Z","#ec83ef","#802c98")+
    line("M36 55Q43 30 68 29","#ffe1ff",10)+dot(58,66,7,"#50204c")+dot(102,66,7,"#50204c")+line("M73 73Q80 82 88 73","#50204c",4)),
  weed:icon(kelp+oval(80,139,52,13,"#13685e")),
};

export const lagoon=`<div class="ple-sea">
  <div class="ple-rays"></div>
  ${repeat(12,i=>`<i style="left:${(i*37+7)%96}%;animation-delay:-${i*.63}s;width:${1.5+i%4}cqmin"></i>`)}
  <svg class="ple-floor" viewBox="0 0 1200 270" preserveAspectRatio="none" aria-hidden="true">
   ${path("M0 64Q244 193 521 132T1200 37V270H0Z","#e5b469")+
    path("M0 66Q268 246 654 150T1200 125V270H0Z","#ffe3a2")+
    repeat(26,i=>oval((i*179+41)%1200,168+i*i%97,4+i%11,6,"#d4975677"))+
    group(9,-24,1.5,kelp)+group(982,-54,1.7,kelp)+
    group(258,202,1,path("M0-51L14-13 53-10 22 17 32 48 0 32-37 47-24 13-52-13-12-17Z","#ff7451")+dot(0,0,10,"#ffc179"),12)}
  </svg>
</div>`;
