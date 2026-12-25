// The same 40 landmarks drive both the numbered buttons and the final illustration.
function dragon({ id, name, colors, accent, egg, horns, wing, tail, markings, pupil }) {
  const [, shade, ink] = colors;
  const [hornX, hornY, earX, earY] = horns;
  const [peakX, peakY, tipX, tipY, notchX, notchY, lowerX, lowerY] = wing;
  const [endX, endY, leftEdge, rightEdge] = tail;
  const points = [
    [60,245,"Q56 205"], [104,191,"L"], [160,180,"Q169 140"],
    [199,118,"Q216 106"], [250,98,"Q222 65"], [hornX,hornY,"Q290 44"],
    [312,94,"Q351 84"], [earX,earY,"Q403 88"], [377,132,"Q413 111"],
    [458,126,"Q438 173"], [397,193,"Q380 212"], [378,252,"Q406 270"],
    [447,277,"Q475 233"], [514,193,"Q551 143"], [612,107,"Q668 71"],
    [peakX,peakY,"Q807 44"], [tipX,tipY,"Q831 114"], [notchX,notchY,"Q850 177"],
    [lowerX,lowerY,"Q810 197"], [752,245,"Q794 261"], [811,311,"Q856 351"],
    [902,357,"Q967 365"], [1008,334,"Q1054 306"], [1064,260,leftEdge],
    [1015,200,"Q1076 162"], [endX,endY,rightEdge], [1160,251,"Q1140 281"],
    [1119,303,"Q1106 370"], [1062,415,"Q999 470"], [930,473,"Q867 478"],
    [777,444,"Q783 495 804 533Q817 567"], [754,569,"Q690 577"],
    [640,560,"Q623 546"], [632,471,"Q550 496"], [467,461,"Q459 510"],
    [470,552,"Q461 589"], [305,558,"Q272 536 327 511L"], [319,413,"Q306 340"],
    [249,310,"Q193 328"], [116,312,"Q61 304"],
  ];
  const membranes = `M447 277Q475 233 514 193Q551 143 612 107Q668 71 ${peakX} ${peakY}
      Q807 44 ${tipX} ${tipY}Q831 114 ${notchX} ${notchY}Q850 177 ${lowerX} ${lowerY}
      Q810 197 752 245Q794 261 811 311
      Q710 286 601 329Q501 332 447 277Z`;
  return {
    id, name, colors, points, smallDots: true, egg,
    eggText: id === "yellowDragon" ? "#503217" : "#fff",
    behind: `<path fill="${shade}" stroke="${ink}" stroke-width="8" stroke-linejoin="round"
      d="M383 410L402 525Q435 550 522 536Q545 520 509 497L486 407Z
         M707 403L765 534Q817 552 869 526Q882 508 846 492L777 409Z"/>`,
    details: `
      <path fill="${accent}" d="M52 269Q203 235 285 268C379 292 376 412 649 425
        Q594 505 466 469L341 480L230 345L70 345Z"/>
      <path fill="${accent}" d="M211 111L327 95L404 145L434 17L159 10Z"/>
      <path d="M380 152L437 136L387 180Z" fill="${accent}"/>
      <path d="${membranes}" fill="${accent}" stroke="${ink}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M510 286Q623 110 ${tipX} ${tipY}M540 313Q690 175 ${notchX} ${notchY}
        M587 324Q678 241 752 245" fill="none" stroke="${shade}" stroke-width="16" stroke-linecap="round"/>
      <path d="M1064 260Q1080 260 1119 303L1200 303V60H960V280Z" fill="${accent}"/>
      <path d="M1056 351Q991 414 856 399" fill="none" stroke="${accent}" stroke-width="13" stroke-linecap="round"/>
      <g fill="${accent}">${markings.map(([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
      <path d="M325 565q8-46 36 4q16-49 37 4M658 570q8-47 34 3q16-47 37 4"
        fill="${accent}" stroke="${accent}" stroke-width="8"/>
      <ellipse cx="243" cy="197" rx="38" ry="43" fill="white"/>
      <ellipse cx="235" cy="199" rx="26" ry="32" fill="${pupil}"/>
      <ellipse cx="231" cy="201" rx="17" ry="24" fill="#192239"/>
      <circle cx="221" cy="187" r="10" fill="white"/><circle cx="241" cy="209" r="5" fill="white"/>
      <ellipse cx="298" cy="241" rx="25" ry="13" fill="#ff9d9a"/>
      <ellipse cx="104" cy="224" rx="8" ry="6" fill="${ink}"/>
      <path d="M95 265Q152 300 202 254" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
      <path d="M161 280L178 298L185 270Z" fill="white"/>
    `,
  };
}

export const dragons = [
  dragon({
    id: "blackDragon", name: "Чёрный дракон", colors: ["#55596b", "#212132", "#111324"],
    accent: "#b3a7f6", egg: "#323143", pupil: "#8ddc65",
    horns: [209,34,400,40], wing: [723,31,909,54,784,160,912,226],
    tail: [1150,93,"L","L"], markings: [[425,327,11],[464,355,15],[511,374,9],[762,356,16]],
  }),
  dragon({
    id: "blueDragon", name: "Синий дракон", colors: ["#499dff", "#234eca", "#143379"],
    accent: "#93eeff", egg: "#2867d4", pupil: "#47bed9",
    horns: [270,31,368,33], wing: [730,66,853,87,774,157,883,224],
    tail: [1085,76,"Q1019 242","Q1181 137"], markings: [[697,364,27],[759,343,15],[806,375,12],[327,198,10]],
  }),
  dragon({
    id: "greenDragon", name: "Зелёный дракон", colors: ["#86d860", "#209663", "#115840"],
    accent: "#fff2a0", egg: "#198354", pupil: "#eca835",
    horns: [189,48,408,53], wing: [710,45,847,36,776,153,866,196],
    tail: [1101,105,"Q1001 266","Q1195 138"], markings: [[456,328,15],[498,353,13],[541,364,11],[579,372,9],[617,378,7]],
  }),
  dragon({
    id: "yellowDragon", name: "Жёлтый дракон", colors: ["#fff35b", "#ffc01e", "#99501a"],
    accent: "#ff9452", egg: "#ffd528", pupil: "#56b6b2",
    horns: [247,38,371,60], wing: [697,77,822,114,742,169,844,235],
    tail: [1118,133,"Q1003 239","Q1175 162"], markings: [[421,316,10],[681,361,23],[741,361,13],[789,377,9]],
  }),
  dragon({
    id: "redDragon", name: "Красный дракон", colors: ["#ff6752", "#d71c39", "#861833"],
    accent: "#ffcc67", egg: "#db2a36", pupil: "#f7b340",
    horns: [177,32,423,34], wing: [763,31,943,79,814,146,924,243],
    tail: [1159,76,"L978 268L","L1117 192L"], markings: [[323,157,12],[346,187,8],[680,342,17],[737,359,21],[792,377,10]],
  }),
  dragon({
    id: "violetDragon", name: "Фиолетовый дракон", colors: ["#be8cff", "#7135bd", "#482177"],
    accent: "#ffaddf", egg: "#8045c7", pupil: "#42d3c3",
    horns: [234,32,356,39], wing: [717,49,858,93,790,154,881,250],
    tail: [1126,124,"C1010 272 973 222","C1215 94 1187 204"], markings: [[318,172,10],[344,204,7],[443,331,15],[480,362,7],[719,364,24],[770,372,9]],
  }),
];
