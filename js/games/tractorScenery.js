import { repeat, tree, wheel } from "./cityPlay.js";

const barn=`<g stroke="#813734" stroke-width="5">
  <path d="M0 0V-100L82-161L164-100V0Z" fill="#d84e3e"/>
  <path d="M-9-95L82-164L175-95" fill="none" stroke="#30455b" stroke-width="16"/>
  <rect x="26" y="-75" width="104" height="75" fill="#a63735" stroke="#ffeaca"/>
  <path d="M26-75L130 0M26 0L130-75" stroke="#ffeaca"/>
  <rect x="63" y="-119" width="38" height="25" fill="#83d7f0" stroke="#ffeaca"/></g>`;

export function farm(sunset=false){
  return `<rect width="720" height="480" fill="url(#farm-sky)"/>
    <defs><linearGradient id="farm-sky" x2="0" y2="1">
      <stop stop-color="${sunset?"#ad83ce":"#65c5fa"}"/><stop offset=".45" stop-color="${sunset?"#ffca73":"#fff7cf"}"/>
    </linearGradient></defs>
    <circle cx="552" cy="${sunset?102:53}" r="42" fill="#ffe680" stroke="#fff4ba66" stroke-width="16"/>
    <path d="M24 51Q32 26 61 34Q94-12 141 35Q176 26 182 51Z" fill="#ffffffbc"/>
    <path d="M0 104Q115 53 239 107Q406 43 555 107Q636 61 720 87V480H0Z" fill="#72b45c"/>
    <path d="M0 124Q290 76 648 126L720 112V480H0Z" fill="${sunset?"#c4b954":"#a5cf69"}"/>
    <g transform="translate(189 114) scale(.61)">${barn}</g>
    ${[20,82,315,463,648,703].map((x,i)=>tree(x,124,.23+.08*(i%2))).join("")}
    <path d="M0 138H720" stroke="#ae6938" stroke-width="11"/>
    ${repeat(17,i=>`<path d="M${18+i*43} 119v39" stroke="#ffe6aa" stroke-width="12"/>`)}`;
}

export function machine(parts,attachment=""){
  return `<ellipse cx="415" cy="464" rx="403" ry="38" fill="#47321844"/>
    <g stroke="#1a304a" stroke-width="6">
      ${parts.map(([,art],i)=>`<g class="t-part t-part-${i}">${art}</g>`).join("")}
      ${attachment}
    </g>`;
}

export const cutter=`<path d="M738 348L937 423" stroke="#504338" stroke-width="41"/>
  <path d="M824 360V458H1160L1110 399H952Z" fill="#f06431" stroke-width="15"/>
  <g class="wheat-reel" stroke-width="23" stroke="#884727" fill="none">
    <circle cx="1000" cy="341" r="115" fill="#fbbf34aa"/>
    ${repeat(6,i=>`<path transform="rotate(${i*60} 1000 341)" d="M1000 341H1115v38"/>`)}
    <circle cx="1000" cy="341" r="25" fill="#ffcd3c"/></g>`;

export const trailer=`<path d="M120 374H-259" stroke-width="38"/>
  <path d="M-681 140H-52L-108 376H-604Z" fill="#e76936" stroke-width="16"/>
  <path d="M-569 216H-165M-527 281H-181" stroke="#ffc85b" stroke-width="35"/>
  ${wheel(-492,398,78,0)}${wheel(-218,398,78,0)}`;

export const scoop=`<g class="farm-arm">
  <path d="M569 262L832 2L1107 177" fill="none" stroke-width="70"/>
  <path d="M569 262L832 2L1107 177" fill="none" stroke="#ffb02c" stroke-width="46"/>
  <circle cx="832" cy="2" r="39" fill="#ffdc61" stroke-width="14"/>
  <g class="farm-bucket"><path d="M978 294Q993 144 1147 207V302Z" fill="#9b5630" class="scoop-load"/>
  <path d="M1092 153L1173 173V326H959Q954 276 1083 260Z" fill="#ffb024" stroke-width="17"/>
  <path d="M1065 297H1139" stroke="#ca7120" stroke-width="17"/></g></g>`;

const ear=`<path d="M0 0V-57M0-12L-11-25M0-17L10-28" stroke="#b17423" stroke-width="3"/>
  ${repeat(4,i=>`<path d="M0 ${-27-i*6}l-6-5m6 5l6-5" stroke="#ffe271" stroke-width="5"/>`)}`;
export function grainRow(index,y){
  return `<g transform="translate(0 ${y})">
    <rect x="7" y="-47" width="706" height="59" rx="15" fill="${index%2?"#b87e41":"#c88b42"}"/>
    <path d="M14 0H704" stroke="#eeb763" stroke-width="10" stroke-dasharray="3 13" stroke-linecap="butt"/>
    <g class="crop">${repeat(33,j=>`<g transform="translate(${146+14*j} 0) scale(1 ${.78+(j*13%9)/32})">${ear}</g>`)}</g>
    </g>`;
}
export const sack=`<path d="M28 10L45 16L69 8L59 32C103 90 75 94 49 94S-3 89 37 32Z" fill="#efb660" stroke="#75412e" stroke-width="5"/>
  <path d="M34 30H62" stroke="#874e30" stroke-width="8"/>
  <g transform="translate(49 84) scale(.72)">${ear}</g>`;
export const mill=`<path d="M73 392L116 165H255L296 392Z" fill="#ffeca8" stroke="#744633" stroke-width="7"/>
  <path d="M97 176L184 70L276 176Z" fill="#d6553e" stroke="#743431" stroke-width="7"/>
  <path d="M151 390V331a33 33 0 0 1 66 0V390Z" fill="#824831"/>
  <g class="mill-blades">${repeat(4,i=>`<g transform="rotate(${i*90+30} 184 174)">
    <path d="M184 174V19H225L210 121H184" stroke="#684432" stroke-width="7" fill="#fffde1"/></g>`)}
    <circle cx="184" cy="174" r="18" fill="#ffbf29" stroke="#7d5133" stroke-width="7"/></g>`;
export const rubbish=[
  '<path d="M7 25L50 9L93 25V80L50 95L7 80Z" fill="#de8f43" stroke="#78442c" stroke-width="5"/><path d="M7 25L50 44L93 25M50 44V95" fill="none" stroke="#78442c" stroke-width="5"/><path d="M32 17L72 34V51" stroke="#ffe591" stroke-width="11" fill="none"/>',
  '<path d="M37 18H63V31L75 43V87Q52 97 25 87V43L37 31Z" fill="#98edff" stroke="#215579" stroke-width="5"/><rect x="33" y="6" width="34" height="16" rx="5" fill="#2677cf"/><path d="M29 61H71" stroke="#248ac4" stroke-width="22"/><circle cx="50" cy="61" r="8" fill="#fff"/>'
];
