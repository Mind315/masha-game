// All art is inline so the same hen can walk, peck and settle in her nest.
function svg(body, box = "0 0 120 120") {
  return `<svg viewBox="${box}" fill="none" stroke="#693f30" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

const feathers = [
  ["#fffbeb", "#e7c89e", "#c68354"],
  ["#fbb357", "#df7134", "#954336"],
  ["#fff7dd", "#d39761", "#774036"],
  ["#c2d6e5", "#859bb8", "#516182"],
  ["#ef8955", "#b84d31", "#71364a"],
  ["#ffe195", "#f7a640", "#bb5327"],
];

export function hen(index) {
  const [body, wing, tail] = feathers[index];
  return svg(`
    <g class="yard-legs" stroke-width="5">
      <path d="M47 88v20l-7 5m7-5 10 3"/>
      <path d="M70 88v20l-7 5m7-5 10 3"/>
    </g>
    <g class="yard-plumage">
      <path fill="${tail}" d="M25 79Q-6 69 11 61Q-5 37 17 45C13 20 35 27 38 59Z"/>
      <path fill="${body}" d="M59 42Q45 57 29 53C8 42 13 80 36 94C64 112 102 95 100 66L94 43Z"/>
      <path fill="${wing}" stroke="none" opacity=".55" d="M27 81Q66 106 98 72C92 106 48 109 27 81"/>
      <path fill="${wing}" d="M30 64C48 70 53 48 67 62C84 80 49 98 30 64Z"/>
      <path stroke="${body}" stroke-width="4" d="M45 70q7 3 12-4m-2 10 6-4"/>
      <g class="yard-head">
        <path fill="#ef5144" d="M63 29C47 13 65 6 71 16C72-1 90 2 87 15C103 4 109 27 91 28Z"/>
        <path fill="#e84c3c" d="M95 48C117 69 89 78 90 55Z"/>
        <path fill="${body}" d="M56 49C54 9 105 13 103 43Q102 51 98 55L100 62Q96 69 89 62Q81 73 76 61Q65 67 63 56"/>
        <path fill="#ffb02c" d="M100 40L116 48 99 53Z"/>
        <circle cx="87" cy="39" r="6.3" fill="#352737" stroke="none"/>
        <circle cx="89" cy="37" r="2.3" fill="white" stroke="none"/>
        <ellipse cx="76" cy="49" rx="7" ry="4" fill="#f58873" stroke="none"/>
      </g>
    </g>`);
}

export const chick = svg(`
  <path d="M47 89v17l-9 4m9-4 7 5m20-22v17l9 4m-9-4-7 5" stroke-width="5"/>
  <path fill="#ffb525" d="M38 61C-13 34 8 100 40 77M82 61C133 34 112 100 80 77"/>
  <path fill="#ffe455" d="M37 27Q45 22 51 22L45 9Q56 8 61 19Q64 9 74 9L70 23C108 32 103 70 90 77Q94 101 60 101T30 77Q7 49 37 27Z"/>
  <ellipse cx="60" cy="84" rx="21" ry="13" fill="#fff49e" stroke="none"/>
  <g fill="#38243a" stroke="none">
    <circle cx="42" cy="51" r="6"/><circle cx="78" cy="51" r="6"/>
    <path d="M33 62h6m42 0h6" stroke="#ff9669" stroke-width="7"/>
    <path d="M44 49h.1m36 0h.1" stroke="white" stroke-width="4"/>
  </g>
  <path fill="#ff9733" d="M51 61Q60 52 69 61Q60 73 51 61Z"/>`);

const eggTop = "M18 65C24 29 44 6 60 6S96 29 102 65";
const eggBase = "M18 65C11 126 109 126 102 65";
const seam = "L89 56 77 68 64 54 49 68 37 55 18 65";
const cracks = [
  "M64 54L49 68 37 55", "M64 54L77 68 89 56", "M49 68L54 81 45 93",
  "M64 54L58 42 70 30 65 17", "M77 68L84 82 75 94 79 105"
];
export const egg = svg(`
  <path fill="#fff3cd" d="${eggTop}C109 126 11 126 18 65Z"/>
  <path stroke="none" fill="#f4c38d" d="M24 89Q93 117 86 28C132 108 52 131 24 89"/>
  <path d="M36 49Q39 36 50 28" stroke="white" stroke-width="10"/>
  <path stroke="#de995c" stroke-width="4" d="M35 78h.1m5 7h.1m37-41h.1m-2-9h.1"/>
  ${cracks.map(d => `<path class="yard-crack" stroke-width="4" d="${d}"/>`).join("")}`);
export const shells = [eggTop, eggBase].map(d => svg(`<path fill="#fff2cb" d="${d}${seam}Z"/>`));

export const nest = svg(`
  <ellipse fill="#c98131" cx="60" cy="85" rx="55" ry="24"/>
  <path stroke="#ffe580" stroke-width="5" d="M9 85l32 21M20 96l25-5m-8 12 23-5 34 6M66 93l25 9 20-20m-32 19 24-11"/>
  <path stroke="#ac6028" d="M17 87l25 11m19 5 30-10m-43 13 21-4"/>`);

export const grains = svg(`
  <ellipse cx="60" cy="76" rx="55" ry="22" fill="#99662044" stroke="none"/>
  ${[[15,72],[35,54],[55,69],[82,61],[105,76],[75,85],[35,84],[62,47]].map(([x,y],i) =>
    `<ellipse cx="${x}" cy="${y}" rx="10" ry="7" transform="rotate(${i%2 ? 35 : -27} ${x} ${y})" fill="#ffdc3f" stroke="#a45b15"/>`).join("")}`);

export const sack = svg(`
  <path fill="#d88d45" d="M27 34Q7 11 28 14L98 14Q110 16 93 35C128 104 99 110 60 110S-8 105 27 34Z"/>
  <path fill="#ffcc78" stroke="none" d="M31 39Q68 46 86 39Q118 95 66 101Q-5 106 31 39"/>
  <ellipse cx="60" cy="20" rx="41" ry="12" fill="#f8b526"/>
  <path d="M26 33Q59 42 94 33M30 41Q24 47 24 56M88 42L94 53" stroke-width="5" stroke="#95582f"/>
  <path d="M31 19l5-3m10 5 4 2m8-9 4 2m6 8 4-2m8-5h6" stroke-width="6" stroke="#ffed87"/>
  <circle cx="60" cy="70" r="26" fill="#fff3c9"/>
  <path d="M60 90V57m0 23-12-8m12 0 12-8M60 69l-11-8m11 20 11-7" stroke="#c07d1e" stroke-width="6"/>
  <path d="M60 60l-3-7 4-5 3 6Z" fill="#c07d1e" stroke="#c07d1e"/>`);

export const bucket = svg(`
  <path d="M15 54C6-6 114-6 105 54" stroke="#355375" stroke-width="6"/>
  <path d="M45 14Q59 10 75 14" stroke="#ad653b" stroke-width="10"/>
  <path fill="#479fe1" stroke="#254e78" d="M13 44L25 99Q60 114 95 99L107 44Z"/>
  <path d="M29 61L36 91" stroke="#9fe7ff" stroke-width="8"/>
  <ellipse cx="60" cy="44" rx="49" ry="15" fill="#265585" stroke="#dbf5ff" stroke-width="5"/>
  <g class="yard-water" stroke="none">
    <ellipse cx="60" cy="47" rx="43" ry="10" fill="#57e4ff"/>
    <path stroke="#fff" d="M29 46Q44 41 59 44m14 4h9" stroke-width="4"/>
    <path d="M63 61Q43 89 63 92Q83 90 63 61" fill="#e2fcff"/>
  </g>`);

const basketRim = svg(`
  <path fill="#d9893e" d="M6 57L20 100Q60 118 100 100L114 57Z"/>
  <path d="M24 60l10 41m14-41 4 44m20-44-4 44m28-44-10 41" stroke="#9f532c" stroke-width="6"/>
  <path d="M16 74Q60 87 104 74M22 89Q60 102 98 89" stroke="#ffc169" stroke-width="7"/>
  <path fill="#ffba59" d="M9 51Q60 61 111 51Q124 56 112 65Q60 76 8 65Q-4 56 9 51Z"/>`);
export function basket(count) {
  return svg('<path d="M17 58C15-9 105-9 103 58" stroke="#9c562e" stroke-width="9"/><ellipse cx="60" cy="56" rx="52" ry="14" fill="#874023"/>') +
    Array.from({length: count}, (_, i) => `<span style="left:${(i < 3 ? 9 : 18) + i % 3 * 25}%;top:${i < 3 ? 9 : 31}%">${egg}</span>`).join("") + basketRim;
}
