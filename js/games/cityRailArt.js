const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join("");

export function skyline() {
  const towers = repeat(14, i => {
    const h = [152,210,115,175,134,246,195][i%7];
    return `<g transform="translate(${i*90} ${320-h})">
      <rect width="83" height="${h}" rx="7" fill="${["#89bed6","#a4cfe2","#8fb7d2","#b0d8e6"][i%4]}"/>
      <path d="M16 0v-12h43V0" fill="#9dc6db"/>
      ${repeat(Math.floor(h/32),j=>`<path d="M10 ${18+j*32}h14m9 0h14m9 0h14" stroke="#dcf4fa" stroke-width="16"/>`)}
    </g>`;
  });
  const street = repeat(7,i => {
    const wall = ["#ffb998","#ffde91","#86d4c8","#f99c89","#a6addd","#ffe1aa","#80cfde"][i];
    const roof = ["#cd6351","#386b96","#388b94"][i%3];
    return `<g transform="translate(${180*i} ${202-(i%3)*26})">
      <rect x="4" width="157" height="191" rx="6" fill="${wall}"/>
      <path d="M-1 0l17-26h130l20 26Z" fill="${roof}"/>
      <path d="M2 3h160" stroke="#fff2c6" stroke-width="7"/>
      ${repeat(6,j=>`<g transform="translate(${18+j%3*46} ${21+Math.floor(j/3)*56})">
        <rect width="32" height="39" rx="5" fill="#518cb2" stroke="white" stroke-width="5"/>
        <path d="M0 16h32M16 0v39" stroke="#fff5dc" stroke-width="3"/>
      </g>`)}
      <path d="M147 145v-59" stroke="#84503d" stroke-width="10"/>
      <ellipse cx="149" cy="73" rx="32" ry="49" fill="#389873"/>
      <ellipse cx="140" cy="63" rx="24" ry="39" fill="#79c96c"/>
    </g>`;
  });
  return `<div class="rail-horizon" aria-hidden="true">${repeat(2,()=>`<svg viewBox="0 0 1260 365" preserveAspectRatio="none">
    <g fill="#fff" opacity=".82">${repeat(4,i=>`<path transform="translate(${65+310*i} ${45+i%2*47})" d="M0 22Q-3 0 27 3C39-37 101-26 102 6Q142 0 143 22Z"/>`)}</g>
    ${towers}${street}
    <path d="M0 321Q80 286 160 314T322 316T488 312T650 315T811 311T987 316T1160 315L1260 321V365H0" fill="#68b365"/>
    <path d="M0 332H1260V365H0" fill="#98d563"/>
  </svg>`)}</div>`;
}

export function mountains() {
  const forest = repeat(23, i => {
    const height = 60 + (i*37)%95;
    return `<g transform="translate(${i*55+18} 325) scale(${height/100})">
      <path d="M0-100L-22-59H-13L-31-27H-21L-38 0H38L21-27H31L13-59H22Z" fill="${i%2 ? "#103759" : "#1c5376"}"/>
      <path d="M0-100L-20-62L-4-70 3-65 9-74 19-64Z" fill="#c8eaff"/>
    </g>`;
  });
  const cabins = repeat(5, i => `<g transform="translate(${45+i*256} ${255-i%2*32})">
    <path d="M8 0H110V88H8Z" fill="#754868"/>
    <path d="M0 0L58-44L118 0Z" fill="#4a3457" stroke="#c3e6ff" stroke-width="9" stroke-linejoin="round"/>
    <path d="M24 28h23m24 0h23" stroke="#ffcc72" stroke-width="27"/>
    <path d="M35 14v28m47-28v28" stroke="#b87746" stroke-width="4"/>
  </g>`);
  return `<div class="rail-horizon" aria-hidden="true">${repeat(2,()=>`<svg viewBox="0 0 1260 365" preserveAspectRatio="none">
    ${repeat(4,i=>`<g transform="translate(${i*315+148} ${38+(i*53)%94})">
      <path d="M-265 310L0 0L251 310Z" fill="#525caa"/>
      <path d="M-265 310L0 0L-37 116L-11 138L-85 310Z" fill="#778ad2"/>
      <path d="M-83 97L0 0L79 98L29 69L15 91L-5 55L-53 109L-39 67Z" fill="#d2eaff"/>
    </g>`)}
    ${forest}${cabins}
    <path d="M0 310Q94 281 210 310T420 310T630 310T840 310T1050 310T1260 310V365H0" fill="#a2c6ec"/>
  </svg>`)}</div>`;
}

export function woodland() {
  const pines = repeat(23, i => `<g transform="translate(${i*56+18} 331) scale(${.55+(i*19%45)/100})">
    <path d="M0 0V-150" stroke="#79462a" stroke-width="18"/>
    <path d="M0-300L-51-202H-32L-72-120H-48L-87-46H87L48-120H72L32-202H51Z" fill="${["#16745e","#338d63","#236954"][i%3]}"/>
    <path d="M0-300L-51-202H-32L-72-120H-48L-87-46L0-82L-31-80L0-154H-20L0-228Z" fill="#ace66b" opacity=".55"/>
  </g>`);
  return `<div class="rail-horizon" aria-hidden="true">${repeat(2,()=>`<svg viewBox="0 0 1260 365" preserveAspectRatio="none">
    <path d="M0 150Q216 0 420 150T840 150T1260 150V365H0" fill="#8dca93"/>
    ${pines}<path d="M0 310Q160 270 315 310T630 310T945 310T1260 310V365H0" fill="#99cc4e"/>
    ${repeat(28,i=>`<circle cx="${i*45+19}" cy="${323+i%4*6}" r="6" fill="${i%2?"#fff3a1":"#fff"}"/>`)}
  </svg>`)}</div>`;
}

export function stationArt(stop, level) {
  const cargo = Math.min(stop,5-stop) + 3*level;
  if (level === 2) return `<svg class="rail-place" viewBox="0 0 360 218" aria-hidden="true">
    <path d="M28 220V78H332V220" fill="#b46a38" stroke="#804328" stroke-width="8"/>
    ${repeat(6,i=>`<path d="M29 ${92+i*23}H331" stroke="#e3954e" stroke-width="14" stroke-linecap="round"/>`)}
    <path d="M4 88L92 28H268L356 88Z" fill="${["#38645a","#b33f34","#466881"][stop%3]}" stroke="#6b4026" stroke-width="7"/>
    <path d="M60 211V117H115V211M245 211V117H300V211" fill="#90dbf0" stroke="#fff1bc" stroke-width="9"/>
    <circle cx="180" cy="55" r="48" fill="#fff3cd" stroke="#764122" stroke-width="8"/>
    <g transform="translate(180 56) scale(1.25)" stroke-width="3">${goods[cargo]}</g>
  </svg>`;
  if (level === 1) return `<svg class="rail-place" viewBox="0 0 360 218" aria-hidden="true">
    <path d="M24 82H336V218H24Z" fill="${["#495b87","#ac5a56","#7e588d","#325e81","#ab6a51","#387579"][stop]}"/>
    <path d="M296 74V23H314V74" fill="#914c59"/>
    <path d="M8 88L55 36H305L352 88Z" fill="#344574" stroke="#d7efff" stroke-width="12" stroke-linejoin="round"/>
    ${repeat(6,i=>`<g transform="translate(${40+i*48} 110)">
      <rect width="37" height="62" rx="6" fill="#ffd46a" stroke="#2d3556" stroke-width="5"/>
      <path d="M18 0V62M0 26H37" stroke="#b47b50" stroke-width="4"/>
    </g>`)}
    <path d="M29 90H331" stroke="#ffe990" stroke-width="9" stroke-dasharray="1 18" stroke-linecap="round"/>
    <circle cx="180" cy="52" r="46" fill="#fff5da" stroke="#273965" stroke-width="7"/>
    <g transform="translate(180 57)" stroke-width="4">${goods[cargo]}</g>
  </svg>`;
  const tree = (x,y) => `<g transform="translate(${x} ${y})">
    <path d="M0 5V154" stroke="#995735" stroke-width="16"/>
    <circle r="53" fill="#309660"/><circle cx="-10" cy="-12" r="44" fill="#76bf4c"/>
    ${stop === 0 ? [[-32,-21],[16,-6],[-14,20],[1,-35],[32,19]].map(([x,y]) =>
      `<g transform="translate(${x} ${y}) scale(.33)" stroke-width="4">${goods[0]}</g>`).join("") : ""}
  </g>`;
  const garden = stop === 0 || stop === 4;
  const roof = ["","#35a89b","#9759af","#dd5945","","#eb4757"][stop];
  return `<svg class="rail-place" viewBox="0 0 360 218" aria-hidden="true">
    ${garden ? tree(61,90)+tree(296,80)+tree(182,61) : `
      <rect x="36" y="69" width="286" height="149" fill="#ffdf96"/>
      ${repeat(5,i=>`<rect x="${52+53*i}" y="113" width="42" height="89" rx="8" fill="#5289a8" stroke="#fff5ce" stroke-width="6"/>`)}
      <path d="M18 96L57 34H303L342 96Z" fill="${roof}"/>
      ${repeat(6,i=>`<path d="M${18+i*54} 96l${39-i*13} -62h21L${45+i*54} 96Z" fill="#fff9da" opacity=".8"/>`)}
      <rect x="13" y="91" width="334" height="13" rx="6" fill="${roof}"/>
    `}
    <g transform="translate(180 54)">
      <circle r="46" fill="#fff9db" stroke="#234e70" stroke-width="7"/>
      <g stroke-width="4" transform="translate(0 5) scale(.92)">${goods[cargo]}</g>
    </g>
    <path d="M12 216V140H346V216" fill="#f3bf7b"/>
    <path d="M5 141H355M5 172H355" stroke="#fff3cd" stroke-width="12"/>
  </svg>`;
}

function wheel(x,r) {
  return `<g transform="translate(${x} ${212-r})"><g class="rail-wheel">
    <circle r="${r}" fill="#18384f" stroke="#122d46" stroke-width="3"/>
    <circle r="${r*.77}" fill="#ef5945" stroke="#fff0bc" stroke-width="4"/>
    ${repeat(4,i=>`<path transform="rotate(${i*45})" d="M0 -${r*.68}V${r*.68}" stroke="#a23335" stroke-width="4"/>`)}
    <circle r="8" fill="#ffda74" stroke="#512e38" stroke-width="3"/>
  </g></g>`;
}

export const engine = `<g class="rail-engine" stroke="#143654" stroke-width="5" stroke-linejoin="round">
  <g stroke="none" fill="#fff" class="rail-steam"><circle cx="185" cy="27" r="13"/><circle cx="163" cy="15" r="17"/><circle cx="134" cy="6" r="20"/></g>
  <path d="M7 162h234l24 35h-39l-15-17H7Z" fill="#e84535"/>
  <rect x="16" y="46" width="90" height="118" rx="9" fill="#197bd0"/>
  <g data-piece="roof">
  <path d="M6 57V37Q57 20 115 37V57Z" fill="#f3513d"/>
  <path d="M16 41Q58 30 104 41" fill="none" stroke="#ff9f70"/>
  </g><g data-piece="window">
  <rect x="32" y="68" width="56" height="54" rx="13" fill="#a2e8ff" stroke="#fff1ba" stroke-width="7"/>
  <path d="M44 101l20-22m-9 29 21-23" stroke="white" opacity=".8"/>
  </g><g data-piece="bell">
  <path d="M128 94V80a16 16 0 0 1 32 0v14Z" fill="#ffbf31"/>
  </g><g data-piece="chimney">
  <path d="M178 101V74l-9-24h52l-9 24v27" fill="#224769"/>
  <rect x="165" y="43" width="60" height="15" rx="6" fill="#f94e3d"/>
  </g><g data-piece="boiler">
  <rect x="97" y="92" width="140" height="72" rx="21" fill="#149dca"/>
  <path d="M111 107h107" stroke="#82e6f4" stroke-linecap="round" stroke-width="9"/>
  <path d="M128 94v68m64-68v68" stroke="#ffce47" stroke-width="12"/>
  </g><g data-piece="light">
  <rect x="219" y="88" width="22" height="78" rx="9" fill="#e74439"/>
  <circle cx="242" cy="120" r="14" fill="#fff9af"/>
  </g>
  <path d="M6 154h238v18H6Z" fill="#ffb02c"/>
  <path d="M30 136h45" stroke="#ffe897" stroke-width="8" stroke-linecap="round"/>
  <g data-wheel="large">${wheel(64,39)}</g>
  <g data-wheel="medium">${wheel(144,31)}</g>
  <g data-wheel="small">${wheel(210,26)}</g>
  <path class="rail-rod" d="M64 173l80 8 66 5" stroke="#fff0cb" stroke-linecap="round" stroke-width="8"/>
</g>`;

export const headlights = `<defs>
  <linearGradient id="train-beam"><stop stop-color="#fffab4" stop-opacity=".9"/><stop offset="1" stop-color="#fff9be" stop-opacity="0"/></linearGradient>
  <radialGradient id="train-halo"><stop stop-color="#ffffde"/><stop offset="1" stop-color="#ffdf50" stop-opacity="0"/></radialGradient>
</defs>
<path d="M952 110L1200 65V230L952 130Z" fill="url(#train-beam)"/>
<circle cx="952" cy="120" r="52" fill="url(#train-halo)"/>
<circle cx="952" cy="120" r="13" fill="#ffffcd"/>
<rect x="742" y="68" width="56" height="54" rx="13" fill="#ffda74" stroke="#fff1ba" stroke-width="7"/>
<path d="M770 69V121" stroke="#dd9b47" stroke-width="4"/>`;

export const goods = [
  `<path d="M0-17q-3-26 22-24Q24-18 0-17" fill="#5ebe45" stroke="#267643"/>
   <path d="M0-18C-43-40-35 33 0 24C35 33 43-40 0-18" fill="#fa4238" stroke="#972c32"/>
   <ellipse cx="-13" cy="-9" rx="6" ry="9" fill="#ffb38e" stroke="none"/>`,
  `<path d="M0 26V0" stroke="#308358" stroke-width="9"/>
   <g fill="#ff87bc" stroke="#ae3b72">${repeat(5,i=>`<circle transform="rotate(${72*i})" cy="-17" r="13"/>`)}</g>
   <circle r="12" fill="#ffe45e" stroke="#c37127"/>`,
  `<path d="M0-17C-34-16-16-51 0-17C18-51 34-16 0-17" fill="none" stroke="#f74957" stroke-width="8"/>
   <rect x="-25" y="-17" width="50" height="45" rx="5" fill="#ffce35" stroke="#9e553b"/>
   <path d="M0-17V28M-25-3H25" stroke="#ea3448" stroke-width="9"/>`,
  `<path d="M-10-24v-6a10 10 0 0 1 20 0v6" stroke="#263958" fill="none"/>
   <path d="M-22-17H22L17 23H-17Z" fill="#ffce39" stroke="#a5521c"/>
   <path d="M-24-16L-13-28H13L24-16ZM-21 25H21" stroke="#253956" fill="#e05245"/>
   <path d="M0-12V16" stroke="#fffabf" stroke-width="12" stroke-linecap="round"/>`,
  `<ellipse cy="-2" rx="28" ry="22" fill="#e99136" stroke="#853a20"/>
   <path d="M-16-5Q-16-13-10-15M-3-3Q-3-13 3-17M10-4Q10-13 16-14" stroke="#ffe7a4" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  `<g fill="#ce824a" stroke="#693b35">
    <circle cx="-18" cy="-22" r="10"/><circle cx="18" cy="-22" r="10"/>
    <circle cy="-5" r="23"/></g>
   <path d="M-10-9h1M9-9h1" stroke="#342139" stroke-width="6" stroke-linecap="round"/>
   <ellipse cy="4" rx="12" ry="10" fill="#ffe7bd" stroke="none"/>
   <ellipse cy="1" rx="5" ry="4" fill="#492c2a" stroke="none"/>
   <path d="M-15 17L0 21L15 17V30L0 24L-15 30Z" fill="#fa475d" stroke="#ae2e39"/>`,
  `<path d="M-29 12L-21-13L-4-25L17-20L29 7L16 20H-19Z" fill="#879bad" stroke="#465b76"/>
   <path d="M-20-10L-5-21L13-17L-6 2Z" fill="#c6d5e0" stroke="none"/>`,
  `<g stroke="#713e27" fill="#ffd28a">${[[-14,7],[14,7],[0,-16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="14"/><circle cx="${x}" cy="${y}" r="6" stroke="#c57836" fill="none"/>`).join("")}</g>`,
  `<g stroke="#934c28" fill="#f2bc62">${repeat(3,i=>`<rect x="-28" y="${-24+i*14}" width="56" height="14" rx="3"/>`)}</g>
   <path d="M-15-25V19M15-25V19" stroke="#4a535d" stroke-width="5"/>`,
];

export const carColors = ["#fa8145","#22af91","#9863d9"];
export const cars = level => carColors.map((paint,i)=>repeat(level===1?2:1,k=>`
  <g transform="translate(${(level===1 ? 610-100*k : 510)-200*i} ${level===1 ? 104 : 0}) scale(${level===1 ? .5 : 1})">
    <g class="rail-wagon" stroke="#163753" stroke-width="4" stroke-linejoin="round">
      <path d="M173 162h38" stroke-width="12"/>
      <g class="rail-load">${repeat(3,j=>`<g transform="translate(${38+j*56} ${j===1?80:93})">${goods[i+3*level]}</g>`)}</g>
      <rect x="10" y="104" width="168" height="65" rx="7" fill="${paint}"/>
      <path d="M15 114h158" stroke="white" opacity=".45" stroke-width="7"/>
      <path d="M32 126v31m124-31v31" stroke="#163753" opacity=".45" stroke-width="8"/>
      <text x="94" y="152" fill="#163753" text-anchor="middle" stroke="white" paint-order="stroke" font-size="46" font-weight="900"></text>
      <rect x="5" y="161" width="178" height="15" rx="6" fill="#344c66"/>
      ${wheel(44,23)}${wheel(144,23)}
    </g>
  </g>`));
