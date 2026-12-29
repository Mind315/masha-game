import { dinosaurs } from "./dinosaurs.js";
import { drawing } from "./diplodocus.js";
import { TractorGame } from "./tractor.js";
import { RocketAssemblyGame } from "./rocketAssembly.js";

const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join("");
const group = (x,y,k,body,angle=0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${body}</g>`;
const dot = (x,y,r,color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const path = (d,fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d,stroke,width) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const rect = (x,y,w,h,fill,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const shadow = (x,y,w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="25" fill="#192139" opacity=".18"/>`;
const cloud = path("M0 50Q-5 8 44 14Q76-42 130 10Q172-8 185 29Q221 17 232 50Z","#fffdf1");
const flower = (color) => repeat(6,i=>group(0,0,1,dot(0,-14,10,color),60*i))+dot(0,0,10,"#ffc33d");
const fern = repeat(7,i=>group(0,0,1,
  path("M0 0Q-50-70 0-144Q41-65 0 0",i%2?"#156c58":"#31a85f")+
  line("M0-10V-102","#9cd765",4),i*23-68));
const palm = line("M0 0Q-44-146 0-279","#955438",38)+
  repeat(6,i=>line(`M-33 ${-35-i*37}l29 -6`,"#cf8243",9))+
  repeat(7,i=>group(0,-274,1,path("M0 0Q68-92 173-18L123-26 135-11Q49-36 0 0",i%2?"#1b875a":"#58bf54"),i*49))+
  dot(0,-263,24,"#b56129")+dot(33,-250,19,"#733727");
const peaks = (x,y,k) => group(x,y,k,path("M0 0L216-254 433 0","#557994")+
  path("M122-143L216-254 313-140 237-165 204-131 178-166","#fff4df"));
const tree = rect(-22,-200,44,220,"#8d4a30",12)+dot(0,-245,114,"#359457")+
  dot(-60,-200,77,"#56b83d")+dot(48,-265,86,"#84cc36")+
  repeat(8,i=>dot((i*71)%185-96,-147-(i*47)%180,16,"#ed4340"));
const barn = rect(0,-178,262,181,"#e55545")+
  path("M-12-173L31-246 130-289 229-246 273-173","#b6353d")+
  line("M-16-173L31-246 130-289 229-246 278-173","#583449",17)+
  rect(69,-136,124,136,"#913949")+line("M70-135H192V0H70ZM70 0L192-135M70-135L192 0","#fff5d5",11)+
  rect(102,-232,56,53,"#a4e7fc",6)+line("M130-232v53M102-206h56","#fff",7);

function land(sky, horizon, ground, back, main, front, sun = 805) {
  return `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${horizon}"/></linearGradient></defs>`+
    rect(0,0,1000,530,"url(#sky)") + dot(sun,117,99,"#ffffff42")+dot(sun,117,76,"#ffe369")+
    group(46,63,1.08,cloud)+group(411,111,.68,cloud)+group(829,164,.93,cloud)+
    path("M0 360Q162 158 475 324T1000 280V550H0Z","#67b6ae")+
    path("M0 369Q268 474 599 313T1000 336V510H0Z","#39987f")+
    path("M0 425Q255 336 533 404T1000 364V700H0Z",ground)+back+
    repeat(25,i=>group(i*43,482+(i*73)%220,.65,
      path("M0 0l-20-26 22 13 14-22-4 24 22-4L13 3","#fffab080")))+
    main+front;
}
const foliage = group(15,701,1.16,fern)+group(978,707,.98,fern)+
  repeat(7,i=>group(74+i*142,652+i%3*17,.72+i%2*.22,flower(i%2?"#ff8692":"#fff7dd")));
function dino(i,x,y,k) {
  return group(x,y,k,drawing(dinosaurs[i],true).svg.replace("<svg ", '<svg width="1200" height="620" '));
}
function vehicle(game, x, y, scale, angle = 0) {
  const [, , width, height] = game.config.viewBox.split(" ");
  return group(x,y,scale,game.icon.replace("<svg ",
    `<svg width="${width}" height="${height}" stroke="#1a304a" stroke-width="6" `),angle);
}
const volcano = path("M530 321L702 87 790 87 977 348Z","#90536b")+
  path("M634 180L702 87H790L875 206 777 150 750 209 705 132Z","#ff6844")+
  repeat(6,i=>dot(695+i*24,55-i*14,28+i*6,"#ffdfd2"));
const lake = path("M0 440Q254 413 513 468T1000 431V700H0Z","#4ecadf")+
  repeat(14,i=>line(`M${(i*137)%906} ${473+(i*29)%200}q30 10 69 0`,"#b3fbf9",8));
const egg = '<ellipse rx="39" ry="52" fill="#fff6c2" stroke="#996036" stroke-width="5"/>'+
  dot(-12,-19,10,"#ed9864")+dot(17,10,9,"#ed9864")+dot(-14,28,5,"#ed9864");
const hay = rect(0,0,134,86,"#ed9c2c",12)+rect(2,0,130,62,"#ffcc42",12)+
  line("M30 3v80M102 3v80","#ac6d28",9)+line("M13 21l8-5M60 26l15-3M50 46l12 6","#fff097",6);
const snowman = dot(0,0,75,"white")+dot(0,-106,55,"#fff")+
  dot(-18,-110,6,"#173e64")+dot(19,-110,6,"#173e64")+
  path("M-8-98L-71-88 -7-83","#f78428")+rect(-63,-176,126,22,"#ce243a",10)+
  rect(-41,-218,82,52,"#eb4a38",22)+line("M-53-57Q0-45 58-62L68-19","#3b72c4",22)+
  dot(0,-9,9,"#325575")+dot(0,28,9,"#325575");
const tractor = (x,y,k) => shadow(x+k*433,y+481*k,406*k)+vehicle(TractorGame,x,y,k);

const spark = path("M0-23L6-6 22 0 6 6 0 23-6 6-22 0-6-6Z","#fff5af");
function cosmos(n) {
  return rect(0,0,1000,700,["#302166","#112d65","#392363"][n])+
    line("M-50 610Q396 280 601 341T1110 15","#8277ef35",276)+
    repeat(80,i=>dot((i*167+38*n)%991,(i*i*73+56*n)%695,2+i%4,"#eaf6ff"))+
    repeat(15,i=>group((i*123+46)%977,(i*57+71*n)%649,.45+i%4*.25,spark));
}
function planet(x,y,k,base,band,ring=false) {
  return group(x,y,k,dot(0,0,110,base)+
    path("M-97-51Q0-10 104-36L110-5Q0 21-109-17ZM-107 21Q10 59 105 27L86 68Q5 103-83 72Z",band)+
    path("M-68 86Q86 85 61-91A110 110 0 0 1-68 86","#240f6038")+
    line("M-74-53Q-62-74-34-83","#ffffff8f",11)+
    (ring?line("M-109-17C-318 45 314 102 109-15","#ffe9ac",22):""),-18);
}
const moon = path("M0 503Q430 359 1000 467V700H0Z","#a7afda")+
  repeat(9,i=>shadow(i*125,525+(i*48)%163,31+i%3*18));
const rover = rect(5,-156,321,135,"#ff9743",30)+rect(78,-287,183,148,"#fff2dc",28)+
  rect(95,-270,148,91,"#2a5979",32)+dot(136,-221,16,"#66fff8")+dot(202,-221,16,"#66fff8")+
  line("M172-291v-65","#a9dafd",13)+dot(172,-353,24,"#ff6262")+
  line("M10-140L-35-247M320-140L390-214","#daeafc",18)+
  repeat(3,i=>dot(40+i*124,0,62,"#33365c")+dot(40+i*124,0,40,"#7778b7")+dot(40+i*124,0,20,"#ffdd61"));

const scenes = [
  ["Диплодок у озера",5,3,()=>land("#59cefa","#fff2b0","#9ee165",
    group(894,425,.78,palm)+lake, dino(0,49,116,.76),foliage)],
  ["Ракета и звёзды",4,4,()=>cosmos(0)+planet(156,142,.97,"#41e8b6","#2e99ca")+
    planet(855,555,1.12,"#fd8756","#ffd570",true)+vehicle(RocketAssemblyGame,31,323,.78,-24)],
  ["Трактор на ферме",5,3,()=>land("#60ceff","#fff2bd","#a3db52",
    group(60,399,1.08,barn)+group(863,419,.79,tree),tractor(151,192,.87),foliage,666)],
  ["Стегозавр и вулкан",6,3,()=>land("#fa8f7a","#ffe593","#ffbf65",
    volcano+group(95,418,.89,palm),dino(1,33,153,.78),foliage,363)],
  ["Луноход",5,4,()=>cosmos(1)+planet(788,170,1.08,"#5ad5fc","#5f8bf5")+
    planet(157,111,.64,"#f5577d","#ff9999")+moon+group(268,516,1.12,rover)+
    line("M845 537V298","#e2f5fc",11)+path("M849 301H972L950 341 972 383H849Z","#ff5260")+group(897,341,1,spark)],
  ["Яблочный сад",5,4,()=>land("#7ce7f1","#fff3b7","#9cdb62",
    repeat(5,i=>group(58+i*226,398+i%2*28,.82+i%2*.22,tree)),
    tractor(305,233,.79)+rect(35,418,265,131,"#b56b38",14)+
    repeat(9,i=>dot(60+i*26,416-i%3*13,23,i%2?"#ef3737":"#ffba28"))+
    repeat(2,i=>dot(94+i*145,547,43,"#1b3853")+dot(94+i*145,547,24,"#ffca50")),foliage)],
  ["Трицератопс и гнездо",5,4,()=>land("#6ce4d9","#fff6ca","#91ce65",
    peaks(106,346,1.2)+group(899,429,1.04,palm),dino(2,34,81,.78),
    group(660,575,1,egg,-16)+group(732,559,1,egg)+group(801,580,1,egg,22)+
    line("M601 603Q728 672 862 602","#a56230",33)+foliage)],
  ["Парад планет",6,4,()=>cosmos(2)+planet(360,340,1.61,"#ffb538","#ff7353",true)+
    planet(121,118,.72,"#eb5d92","#ff96a1")+planet(702,133,.78,"#85e2ec","#3598e5")+
    planet(806,418,1.24,"#b380ff","#734fc7")+planet(111,590,.61,"#a4e667","#32c49b")+
    vehicle(RocketAssemblyGame,410,514,.36,2)],
  ["Зимний трактор",6,4,()=>land("#6995ec","#ffdae9","#f6fcff",
    peaks(-54,383,1.35)+peaks(493,395,1.17)+group(765,388,.8,barn),
    tractor(43,213,.78)+group(838,500,1.2,snowman),
    repeat(44,i=>dot((i*129)%984,(i*i*31)%420,4+i%5,"#ffffffb5"))+
    path("M0 657Q193 588 436 657T1000 619V700H0Z","#b3dcff"),201)],
  ["Долина динозавров",5,5,()=>land("#a993f7","#ffdb9c","#a1d474",
    peaks(370,399,1.42)+group(61,414,.84,palm)+group(927,416,.88,palm),
    dino(8,398,80,.48)+dino(3,27,269,.6)+group(743,502,.84,fern),foliage,369)],
];

export const jigsaws = scenes.map(([title,cols,rows,render],index) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700"
    viewBox="0 0 1000 700" stroke-linecap="round" stroke-linejoin="round">${render()}</svg>`;
  return {id: "jigsaw-" + index, title, cols, rows, src: "data:image/svg+xml," + encodeURIComponent(svg)};
});
