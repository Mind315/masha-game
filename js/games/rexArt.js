import { dot, path, line, repeat, group, rect } from "./jigsawArt.js";

export const skins = [
  ["Зелёный","#bded61","#65c740","#23946d","#124e4b"],
  ["Синий","#88e8ff","#459dfd","#3647b6","#202963"],
  ["Красный","#ffb65a","#ff674a","#c62954","#752641"],
  ["Жёлтый","#fff57e","#ffca27","#ec8626","#753c2b"],
];
const oval=(x,y,w,h,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}"/>`;
const icon = body=>`<svg viewBox="0 0 160 160" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const skin="var(--skin)", shade="var(--shade)", ink="var(--outline)", glow="var(--glow)";
const contour=(d,c,w=7)=>`<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`;
export function rex(id) {
  const gradient = "url(#"+id+")";
  const sole = "M0 0Q35-7 54 28L44 79Q98 95 78 117H-6Q-27 116-21 93L-23 60Q-48 21 0 0Z";
  const toes = [23,48,70].map(x=>group(x,114,1,contour("M-12 0Q-6-29 12 0Z","#fff2cf",4))).join("");
  return `<svg viewBox="0 0 620 480" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="${id}" x1=".2" y1="0" x2=".42" y2="1">
        <stop stop-color="${glow}"/><stop offset=".48" stop-color="${skin}"/><stop offset="1" stop-color="${shade}"/>
      </linearGradient>
    </defs>
    <g class="rex-far">${group(349,333,.97,contour(sole,shade)+toes)}</g>
    <g class="rex-torso">
    ${contour("M357 264Q424 309 451 284Q463 255 476 282L492 279Q504 306 464 323Q418 349 358 314Z",shade)}
    ${contour("M369 175C295 178 254 234 217 287C163 348 70 336 28 273Q9 247 8 285C11 361 103 421 216 389C322 464 458 383 414 252Z",gradient)}
    ${path("M393 231C369 285 337 383 252 388Q342 432 399 367Q438 324 405 242Z","#ffe2a1")}
    ${line("M359 322Q377 339 406 331M345 347Q363 363 385 360","#eeb276",6)}
    ${[[72,342,11],[120,359,9],[174,354,15],[206,339,10],[248,284,15],[219,309,9],[269,260,8]].map(([x,y,r])=>dot(x,y,r,shade)).join("")}
    ${line("M49 334Q91 378 144 374","#ffffff5c",7)}
    <g class="rex-head">
      ${contour("M250 199C195 140 238 42 310 25Q384 5 438 63C452 77 474 77 519 79C608 82 640 203 554 244Q517 266 410 257C341 284 254 269 250 199Z",gradient)}
      ${path("M359 196Q387 216 441 215Q547 229 590 175Q579 267 414 251Q366 253 359 196","#ffe7b0")}
      ${path("M364 194Q462 233 582 180Q537 253 412 234Q381 230 364 194","#803347")}
      ${path("M403 230Q429 207 489 232Q440 243 403 230","#ff898f")}
      ${contour("M388 203L406 228L424 211M494 208L513 229L526 201M537 198L550 210L559 189","#fffdf2",4)}
      ${line("M359 191Q436 238 582 181M352 200Q351 188 366 185",ink,7)}
      ${oval(552,138,12,16,ink)+oval(509,141,8,11,ink)}
      ${line("M456 99Q515 89 553 109","#fff8",10)}
      ${oval(322,195,34,16,"#ff998099")}
      ${[[264,161,9],[288,178,6],[270,187,5],[394,59,9],[415,78,6]].map(([x,y,r])=>dot(x,y,r,shade)).join("")}
      ${line("M281 78Q308 53 341 69",ink,9)}
      <g class="rex-eye">
        ${oval(333,128,50,53,ink)+oval(333,129,44,47,"#fffdf4")+oval(346,131,32,39,"#aa592b")+oval(349,127,28,34,"#20213b")+dot(337,110,13,"white")+dot(360,139,6,"white")}
      </g>
      <g class="rex-lid">${line("M291 127Q320 159 369 124",ink,10)}</g>
    </g>
    ${contour("M319 292Q344 286 378 308Q387 293 401 306L421 301Q433 317 405 335Q378 356 319 319",skin)}
    ${line("M398 309L391 317",ink,5)}
    </g>
    <g class="rex-near">${group(251,323,1.14,contour("M-36 62C-69 11-2-52 46-5Q72 22 47 62L44 79Q98 95 78 117H-6Q-27 116-21 93Z",gradient)+toes+
      dot(-6,18,11,shade)+dot(13,5,7,shade)+dot(16,28,5,shade))}</g>
  </svg>`;
}
const cracks=[
 "M81 13L69 36 85 51","M85 51L66 74","M69 36L48 39","M66 74L90 91",
 "M66 74L42 67 21 88","M85 51L102 43 118 48","M90 91L75 107 89 121",
 "M90 91L108 80 139 98","M89 121L71 146M75 107L52 114 39 130",
];
export const shell=icon(`<defs><radialGradient id="rex-shell" cx=".35" cy=".29" r=".75">
  <stop stop-color="#fffbed"/><stop offset=".68" stop-color="#ffdea1"/><stop offset="1" stop-color="#d48947"/>
  </radialGradient></defs>
  <path d="M80 10C29 10-25 148 80 148S131 10 80 10Z" fill="url(#rex-shell)" stroke="#784430" stroke-width="4"/>`+
  oval(53,53,10,14,"#d49350")+dot(105,83,13,"#d49350")+dot(73,116,8,"#be733a")+dot(44,95,6,"#d49350")+dot(88,38,7,"#d49350")+
  line("M65 28Q51 33 42 54","white",5)+
  cracks.map(d=>'<g class="rex-crack">'+line(d,"#fff3d4",6)+line(d,"#633937",3.6)+'</g>').join(""));
export const items = {
  cactus: icon(line("M82 137V32M82 96Q28 100 28 54M82 74Q135 79 135 40","#145746",42)+
    line("M82 137V32M82 96Q28 100 28 54M82 74Q135 79 135 40","#53bc51",29)+
    line("M76 133V35M24 64V52M130 53V39","#bbef77",6)+
    repeat(5,i=>group(80,24,1,dot(0,-12,10,"#fb4880"),i*72))+dot(80,24,9,"#ffe951")),
  stump: icon(`<path d="M29 48H130Q126 106 151 133Q89 150 10 134Q34 101 29 48Z" fill="#ab562c" stroke="#652f23" stroke-width="7"/>`+
    line("M48 77L39 119M81 93V134M109 73L118 108","#713420",9)+
    oval(80,47,55,29,"#6b3223")+oval(80,47,48,22,"#ffd986")+
    oval(80,47,31,14,"#d98a47")+oval(80,47,22,8,"#ffde88")),
  meat: icon(`<path d="M17 104C5 55 74 9 119 27C170 48 138 119 94 133Q32 155 17 104" fill="#ffb57d" stroke="#873642" stroke-width="7"/>`+
    path("M24 96C15 64 79 16 117 36C158 56 113 113 72 120Q32 127 24 96","#f34649")+
    line("M39 71Q61 46 92 44","#ff9c88",9)+oval(99,76,23,20,"#fff4d2")+dot(99,76,11,"#e98b6f")),
  water: icon(line("M22 60C19-7 140-7 138 62","#415578",9)+path("M16 57L34 138Q80 156 126 138L144 57Z","#386bb9")+
    path("M28 66L41 131Q54 138 77 136V68","#73cbf8")+oval(80,57,69,24,"#c6efff")+oval(80,54,60,17,"#22b1fb")+line("M49 52Q74 45 93 48","white",6)),
  rock: icon(`<path d="M9 115L29 69 71 32 116 41 150 102 127 128 35 132Z" fill="#77829c" stroke="#3b425e" stroke-width="7"/>`+
    path("M30 71L71 36 114 44 87 76 41 101Z","#b6c4d2")+path("M87 76L114 43 146 103 124 124 60 128Z","#525b77")),
  apple: icon(line("M80 63Q81 24 105 13","#7d4127",10)+path("M80 49Q30 49 32 8Q77 12 80 49","#539f39")+
    `<path d="M80 57C1 12 10 143 61 144L80 140C148 170 170 14 80 57Z" fill="#ee3648" stroke="#9d2844" stroke-width="6"/>`+
    line("M56 69Q43 70 44 89","white",9)),
  puddle: icon(oval(80,102,77,32,"#2677be")+oval(80,98,72,29,"#30c6ff")+oval(96,77,52,21,"#30c6ff")+
    line("M24 96Q43 110 86 103M84 79Q97 73 125 78","white",6)),
  moon: icon(path("M99 10C-15 18 18 177 120 135L146 102Q44 118 99 10","#ffbd39")+
    path("M99 10Q50 102 146 102C98 168-23 57 99 10","#ffe357")+dot(111,55,14,"#fff1ab")),
};

const palm = line("M0 0Q-42-145 10-245","#9b5531",36)+
  repeat(5,i=>group(-12,-44*i-15,1,line("M-12 0L10 3","#d98d49",8)))+
  repeat(6,i=>group(7,-247,1,path("M0 0Q44-102 158 6L118-4 129 20Q63-8 0 0",i%2?"#15795b":"#42ad56"),i*60))+
  dot(0,-230,21,"#88452a")+dot(34,-232,17,"#ad6734");
const peak = path("M0 408L284 0 605 408Z","#5bad9d")+path("M284 0L605 408H368Z","#3f938b")+
  path("M171 164L284 0 413 164 322 125 285 169 239 122Z","#fff8e4");
const leaf = path("M0 0Q-42-64 0-129Q34-62 0 0","#25855a")+line("M0-12V-87","#67bc5a",5);
export const valley = `<svg class="rex-valley" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  ${group(38,128,.86,peak)+group(594,55,1.08,peak)+
  path("M0 304Q240 419 531 369T1200 355V700H0Z","#67bf5b")+
  path("M0 388Q325 334 717 415T1200 390V700H0Z","#b7e462")+
  path("M0 629Q372 482 1200 568V700H0Z","#8fcf4f")+
  group(160,465,.96,palm)+group(1051,434,.78,palm)+
  repeat(38,i=>group((i*413)%1200,443+(i*i*31)%248,.6+i%4*.19,
    oval(0,0,18,6,"#74b24d")+dot(0,-8,8,"#fff")+dot(9,-10,7,"#ffcf45")))+
  repeat(2,i=>group(76+i*1036,690,1.26,repeat(6,j=>group(0,0,1,leaf,-78+j*31))))}
</svg>`;
