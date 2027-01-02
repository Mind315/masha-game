import { repeat } from "./cityPlay.js";

export const heights=[3,6,4,5,7];
export const plots=[[122,109],[360,109],[598,109],[122,371],[598,371]];
const trims=["#fff4cd","#33698e","#bf5943","#226c66","#544d8c"];

export function slab(style,paint){
  const accents=[
    "",
    '<path d="M-54-35v70M54-35v70" stroke="#fff9dc" stroke-width="8"/>',
    '<path d="M-58-17h116M-58 15h116M-47-35v18M46-17v32M-47 15v20" stroke="#a1413344" stroke-width="4"/>',
    '<path d="M-56-34H56V34H-56Z" fill="none" stroke="#fff6e2" stroke-width="7"/>',
    '<path d="M-58 35L58-35V35Z" fill="#604bae33"/><path d="M-48-36V35" stroke="white" stroke-width="6"/>',
  ];
  return `<rect x="-60" y="-38" width="120" height="76" rx="4" fill="${paint}" stroke="#81543c" stroke-width="4"/>
    ${accents[style]}<path d="M-54-30H54" stroke="white" opacity=".35" stroke-width="7"/>`;
}

// Each roof has its baseline at y=0, centred on the four columns.
export function rooftop(style,color){
  const shapes=[
    "M-268 0L0-101L270 0Z",
    "M-252 0V-30H-146V-60H88V-30H252V0Z",
    "M-260 0L-126-95L0-23L126-95L260 0Z",
    "M-260 0L-188-79H188L260 0Z",
    "M-260 0V-28L-66-57L-66-93H66V-57L260-28V0Z",
  ];
  const details=[
    '<circle cy="-36" r="20" fill="#ffe68a" stroke="white" stroke-width="6"/>',
    '<path d="M149-32V-96m-22 12h44m-33 18h22" stroke="#324960" stroke-width="7"/>',
    '<g fill="#beeaff" stroke="white" stroke-width="7"><circle cx="-128" cy="-36" r="19"/><circle cx="128" cy="-36" r="19"/></g>',
    '<path d="M-130-75L-170-4M-55-75L-75-4M55-75L75-4M130-75L170-4" stroke="#fff7" stroke-width="10"/>',
    '<circle cy="-50" r="30" fill="#fff5ce" stroke="#363957" stroke-width="6"/><path d="M0-70V-50L16-43" stroke="#363957" stroke-width="6"/>',
  ];
  return `<path d="${shapes[style]}" fill="${color}" stroke="#593845" stroke-width="8"/>${details[style]}`;
}

export function glazing(style,lit=false){
  const frame=trims[style];
  return `<rect class="pane" x="-45" y="-42" width="90" height="84" rx="${[6,3,28,12,4][style]}" fill="${lit?"#ffe473":"#87d4ed"}" stroke="#fffbee" stroke-width="9"/>
    <path d="M0-40V40${style===1?"M-42-15H42":"M-42 0H42"}" stroke="white" stroke-width="6"/>
    ${style===1||style===3?`<path d="M-55 16H55V46H-55Z" fill="${frame}" stroke="white" stroke-width="5"/><path d="M-43 31H43" stroke="#fff9" stroke-width="13" stroke-dasharray="4 14"/>`:""}`;
}

function miniature({style,paint,roof},night){
  const height=heights[style]*76;
  const scale=156/(7*76+108);
  return `<g transform="translate(0 60) scale(.31 ${scale})">
    <rect x="-240" y="${-height}" width="480" height="${height}" fill="${paint}" stroke="#534049" stroke-width="8"/>
    ${repeat(heights[style],i=>`<g transform="translate(0 ${-38-i*76})">
      <path d="M-240 36H240" stroke="${trims[style]}" stroke-width="9"/>
      ${repeat(4,j=>`<rect x="${-214+120*j}" y="-24" width="64" height="${!i&&j===1?60:48}" rx="7" stroke="#fff7df" stroke-width="7" fill="${!i&&j===1?"#935436":night?"#ffe266":"#5197c4"}"/>`)}
    </g>`)}
    <g transform="translate(0 ${-height})">${rooftop(style,roof)}</g>
  </g>`;
}

function oak(x,y){
  return `<g transform="translate(${x} ${y})"><ellipse cy="7" rx="18" ry="7" fill="#183c433d"/>
    <path d="M0 5V-22" stroke="#804c29" stroke-width="8"/>
    <circle cy="-24" r="20" fill="#14734d"/><circle cx="-4" cy="-30" r="16" fill="#70c84f"/></g>`;
}

export function districtMap(homes,night){
  const turf=night?"#266362":"#85ce70";
  return `<rect width="720" height="480" fill="${turf}"/>
    <path d="M0 240H720M241 0V480M479 0V480" stroke="#ffedc8" stroke-width="67"/>
    <path d="M0 240H720M241 0V480M479 0V480" stroke="#50647c" stroke-width="49"/>
    <path d="M0 240H720M241 0V480M479 0V480" stroke="#fff2c9" stroke-width="4" stroke-dasharray="20 18"/>
    <path d="M193 219v43M527 219v43" stroke="white" stroke-width="17" stroke-dasharray="4 5" stroke-linecap="butt"/>
    ${plots.map(([x,y],i)=>{
      const home=homes.find(h=>h.lot===i);
      return `<g transform="translate(${x} ${y})">
        <path d="M0 50V${y<240?98:-98}" stroke="#ffe0a6" stroke-width="24"/>
        <rect x="-87" y="-84" width="174" height="156" rx="24" fill="${home?"#77b456":"#f1cb85"}" stroke="#fff7d9" stroke-width="6" ${home?"":'stroke-dasharray="12 10"'}/>
        ${home?miniature(home,night):""}
        ${oak(-84,73)}${oak(81,78)}
      </g>`;
    }).join("")}
    <circle cx="360" cy="370" r="80" fill="#ffe2a6"/>
    <ellipse cx="360" cy="385" rx="59" ry="37" fill="#43bddc" stroke="#f7faf6" stroke-width="9"/>
    <path d="M360 380Q339 306 320 361M360 380Q381 306 400 361M360 380V314" stroke="#baf8ff" stroke-width="10" fill="none"/>
    ${oak(294,337)}${oak(426,337)}${oak(294,453)}${oak(426,453)}
    <g class="district-bus"><rect x="-35" y="214" width="60" height="24" rx="6" fill="#ffb331" stroke="#26364a" stroke-width="3"/>
      <path d="M-28 222H18" stroke="#276184" stroke-width="9" stroke-dasharray="9 5"/>
      <circle cx="-21" cy="238" r="6"/><circle cx="12" cy="238" r="6"/></g>`;
}
