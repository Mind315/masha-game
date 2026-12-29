import { drawing } from "./diplodocus.js";
import { group, dot, path, line, repeat, rect } from "./jigsawArt.js";

export function animal(figure, key) {
  return drawing({...figure, id: "kid-" + key + figure.id}, true).svg;
}
const icon = body => '<svg viewBox="0 0 200 200" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
export function egg(color, hits=0) {
  return icon(`<path d="M100 10C32 10-16 185 100 185S168 10 100 10" fill="${color}" stroke="#342642" stroke-width="5"/>`+
    path("M33 106C52 184 154 174 167 103Q170 185 100 185T33 106","#45295338")+
    dot(75,63,14,"#ffffffb0")+dot(95,42,6,"white")+dot(133,89,13,"#fff9")+dot(68,131,10,"#fff9")+
    ["M96 11L118 46 92 69","M92 69L120 97 91 120 108 142","M108 142L86 161 100 184M117 97L141 107 164 93M91 120L61 103 34 113"]
      .slice(0,hits).map(d=>line(d,"white",10)+line(d,"#342642",5)).join(""));
}
export const sand = icon(path("M0 164Q18 145 32 91C52 18 153 18 170 103Q179 143 200 164Q104 206 0 164","#b56b38")+
  path("M0 161Q24 118 46 71Q100 6 154 72Q110 50 98 99Q78 151 0 161","#ffda7d")+
  path("M0 164Q78 151 98 99Q135 23 169 105Q179 143 200 164Q104 177 0 164","#eda952")+
  repeat(10,i=>dot(48+(i*53)%110,86+(i*i*23)%67,3+i%5,"#b56b38aa"))+
  path("M95 44Q36 48 52 5Q83 8 95 44M94 44Q98 2 154 4Q142 37 94 44","#40994d"));
export const gem = color => icon(`<path fill="${color}" stroke="#fff9d6" stroke-width="9" d="M42 39H158L191 91 100 185 9 91Z"/>`+
  path("M42 39H158L131 91H67Z","#fff7")+path("M9 91H67L100 185Z","#fff5")+
  path("M191 91H131L100 185Z","#122c5755")+line("M49 56L31 82","white",10));
export const cloud = icon(path("M46 120C-2 117-6 55 42 51C59-15 148 2 149 53C204 44 213 121 152 120Z","#dff7ff")+
  path("M13 95Q93 117 183 97Q182 121 151 122H47Q21 123 13 95","#82c9fd")+
  repeat(3,i=>group(46+i*51,142+i%2*13,1,path("M0-12Q-28 25 0 27Q25 23 0-12","#168de0"))));
export const lantern = icon(line("M73 40Q100-19 127 40","#623654",9)+
  rect(50,32,100,123,"#722843",15)+rect(29,48,142,93,"#d54938",41)+
  rect(57,48,86,93,"#ff922d",29)+rect(81,48,38,93,"#ffef7a",18)+
  line("M100 159V185M88 166L83 183M112 166L117 183","#ffc940",8));
export const star = icon(`<path fill="#ffdd35" stroke="#fff9d1" stroke-width="11" d="M100 8L129 67 193 76 147 122 157 185 100 155 43 185 53 122 7 76 71 67Z"/>`+dot(86,88,11,"#fff"));
export const dirt = icon(repeat(9,i=>dot(43+(i*79)%117,84+i*i%37,7+i%4*3,"#87482a")));
export function scene(magic, portrait=false) {
  const width = portrait ? 460 : 1200;
  const mountain = path("M0 430L260 48 540 430Z",magic?"#7769c4":"#419387")+
    path("M260 48L540 430H351Z","#233d732f")+
    path("M151 209L260 48 380 209 311 175 269 219 218 175Z","#fffaf0");
  const tree = line("M0 0Q-48-110 0-292","#985a39",36)+
    repeat(5,i=>group(0,-292,1,path("M0 0Q74-120 179 16Q73-20 0 0",i%2?"#157e6b":"#52bf65"),i*72));
  const tower = rect(-54,-158,108,224,"#ffe7bf")+path("M-81-158L0-302 81-158Z","#ca4187")+
    rect(-16,-124,32,62,"#77549c",16)+path("M0-300V-358L77-335Z","#ffce45");
  const sunX = width * .8;
  return `<svg class="kids-view ${portrait?"tall":"wide"}" viewBox="0 0 ${width} 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${dot(sunX,118,64,"#fff7b6")+dot(sunX,118,80,"#fff7b647")+
    repeat(portrait?2:4,i=>group(i*331-184,57+i%2*112,1,mountain))+
    group(width*.09,402,.85,magic?tower:tree)+group(width*.92,373,.68,magic?tower:tree)+
    path("M0 324Q240 280 596 387T1200 313V700H0Z",magic?"#907acb":"#75c64d")+
    path("M0 401Q215 501 604 380T1200 417V700H0Z",magic?"#c5aff7":"#b9e270")+
    repeat(portrait?18:46,i=>group((i*379)%width,454+(i*i*7)%239,.65+i%4*.14,
      dot(-6,0,7,"#fffcdd")+dot(6,0,7,"#fff")+dot(0,-7,7,"white")+dot(0,0,5,"#ffb541")))}
  </svg>`;
}
