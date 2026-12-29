import { repeat, group, dot, path, line, rect, shadow, makePictures } from "./jigsawArt.js";

const ink = "#163757", cream = "#fff6ce";
const oval = (x,y,w,h,c) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
const eye = (x,y,r) => dot(x,y,r,"white")+dot(x,y,r*.76,ink)+dot(x-r*.21,y-r*.27,r*.28,"white");
const smile = (x,y,k=1) => group(x,y,k,line("M-32 0Q0 38 32 0",ink,10));
const sky = (a,b) => `<linearGradient id="sky" x2="0" y2="1">
  <stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`+rect(0,0,1000,700,"url(#sky)");
const bubbles = (x,y,k) => group(x,y,k,repeat(5,i=>{
  const a = i%2*52, b = -61*i, r = [22,13,31,16,24][i];
  return dot(a,b,r,"#ffffff55")+dot(a-r*.3,b-r*.4,r*.24,"white");
}));
const coral = color => line("M0 0Q20-72 0-174M6-64Q-63-75-59-136M9-96Q63-110 54-193M-42-90L-90-107M51-137L88-160",color,28);
const kelp = repeat(5,i=>group(0,0,.7+i%3*.19,path("M0 0Q-68-79-9-197Q40-96 0 0",i%2?"#1fc2a1":"#087d85"),i*26-52));
const star = path("M0-51Q9-55 18-16Q92-21 29 16Q49 82 0 36Q-56 79-31 13Q-88-28-15-17Q-5-51 0-51","#ff7849")+
  repeat(5,i=>group(0,0,1,dot(0,-21,5,cream),72*i));
function reef(top,bottom,n) {
  return sky(top,bottom)+repeat(4,i=>path(`M${105+i*270} 0l-270 520 374-520Z`,"#ffffff19"))+
    path("M0 499Q150 443 345 545T745 531Q912 414 1000 465V700H0Z","#15558a80")+
    group(74,588,1.22,kelp)+group(910,582,1.4,coral(n%2?"#ffbb51":"#ff7981"),8)+
    path("M0 548Q287 605 593 555T1000 565V700H0Z","#ffda8c")+
    path("M0 604Q287 552 578 625T1000 612V700H0Z","#fff0bb")+
    repeat(23,i=>oval((i*139+31)%1000,599+(i*i*31)%99,5+i%10,5,"#dc94496e"))+
    group(51,668,.76,coral("#ff675e"),17)+group(966,680,.94,kelp)+
    group(n%2?184:793,633,1,star,17)+bubbles(90,325,.94)+bubbles(856,246,.85);
}
const fish = path("M686 298Q915 90 835 330Q908 534 682 367Z","#ce492f")+
  path("M703 307Q867 158 810 331Q866 487 704 353Z","#ffa51e")+
  path("M325 220Q421 17 617 213L597 393Q474 597 344 452Z","#e45529")+
  oval(466,325,282,164,"#ff8624")+
  path("M184 325Q203 400 320 413Q561 512 748 325C735 524 187 565 184 325","#f76324")+
  '<clipPath id="body"><ellipse cx="466" cy="325" rx="282" ry="164"/></clipPath><g clip-path="url(#body)">'+
  ["M390 140Q296 309 373 510","M544 136Q470 299 558 510","M674 180Q615 309 682 466"].map((d,i)=>
    line(d,ink,i===2?47:74)+line(d,"white",i===2?29:54)).join("")+
  "</g>"+
  path("M395 354Q539 294 504 407Q443 453 395 354","#e45320")+
  path("M395 354Q518 314 488 396Q443 428 395 354","#ffbc38")+
  eye(260,293,43)+smile(255,361,.79);
const turtle = path("M310 332L154 279Q122 299 276 383Z","#71ce64")+
  path("M308 324C55 537 229 625 379 393","#39ba82")+
  oval(469,327,251,143,"#ffdf7b")+
  path("M212 339C217 38 659 14 727 329Q510 447 212 339","#106b62")+
  path("M232 328Q244 216 329 164L356 220L324 319Z M348 152Q481 89 588 165L552 209L372 209Z M611 177Q668 214 704 324L623 317L569 224Z M376 226H550L605 328Q460 383 342 331Z","#94d44b")+
  oval(470,284,67,44,"#c9ee67")+oval(778,322,135,118,"#7cdf72")+
  eye(814,290,36)+smile(837,350,.95)+oval(757,345,27,15,"#ffaaa2")+
  path("M614 373C569 403 431 530 563 535Q682 490 661 380","#4bc989")+
  dot(587,468,14,"#85e993")+dot(560,494,8,"#85e993");
const whale = path("M235 353Q95 340 78 205Q171 169 249 262Q303 133 419 183Q386 310 289 342Q375 409 464 299C705 7 968 291 886 468C803 660 231 635 235 353","#337ad6")+
  path("M299 467Q583 622 886 468Q833 588 617 591Q402 590 299 467",cream)+
  path("M607 434Q389 387 472 490Q551 566 607 434","#1855b1")+
  eye(754,358,37)+oval(733,420,32,16,"#fe9ea8")+smile(825,415,1.16)+
  line("M654 190Q606 24 492 92M669 190Q692 45 804 69","#eaffff",18)+
  dot(471,117,18,"white")+dot(830,97,16,"white")+dot(643,49,12,"white");
const crab = repeat(2,i=>`<g transform="translate(${i*1000} 0) scale(${1-2*i} 1)">`+
  repeat(3,j=>group(338+j*40,398+j*39,1,line("M0 0Q-164-53-170 86","#da3d34",34),-j*13))+
  line("M344 380Q201 416 221 247M396 318L374 215","#ef5031",41)+
  path("M231 289C78 292 69 89 143 96L217 179L237 70C354 104 363 280 231 289","#ff603b")+
  line("M276 120Q326 181 291 222","#ffad62",16)+"</g>")+
  oval(500,409,237,147,"#ff6337")+oval(500,489,168,67,"#ffad62")+
  repeat(2,i=>eye(374+i*252,209,59)+oval(372+i*256,394,37,18,"#ffb3a5"))+smile(500,368,1.65);
const octopus = repeat(8,i=>{
  const x = (i-3.5)*82;
  const d = `M${500+x*.34} 353 Q${500+x*.65} ${604-Math.abs(x)*.63} ${500+x*1.17} ${560-Math.abs(x)*.57}`;
  return line(d,"#7933ae",73)+line(d,i%2?"#ed75d9":"#c879ff",56)+dot(500+x*1.17,560-Math.abs(x)*.57,12,"#ffcce2");
})+oval(500,265,215,183,"#cf79fa")+
  repeat(3,i=>dot(394+i*42,176-i*17,20-i*4,"#f7baff"))+
  repeat(2,i=>eye(410+i*180,265,44)+oval(366+i*268,320,36,19,"#ff96bc"))+smile(500,330,1.1);
function surface(sunset) {
  return sky(sunset?"#d179bf":"#51bffe",sunset?"#ffbb6d":"#fff7dd")+
    dot(sunset?681:158,125,81,"#ffe773")+
    repeat(2,i=>group(40+i*715,110+i*51,.92,path("M0 47Q0 3 48 11Q110-64 156 14Q210 8 212 47Z","white")))+
    repeat(3,i=>group(290+i*84,76+i%2*58,.78,line("M-35-9Q-14-17 0 7Q14-17 36-9",ink,8)))+
    rect(0,369,1000,331,"#1498c8")+
    repeat(5,i=>group(0,388+i*70,1,path("M0 0Q120-52 250 0T500 0T750 0T1000 0V70H0Z",i%2?"#0e71b8":"#29c8d6")));
}
const port = path("M516 437Q800 265 1000 322V456Z","#32577b")+
  path("M701 393L728 171H835L869 388Z",cream)+
  path("M720 233H844L852 288H713Z M708 338H861L869 394H701Z","#f35342")+
  rect(720,113,120,67,ink,8)+rect(745,116,69,55,"#ffe449",4)+
  path("M686 111L780 38L873 111Z","#f35342")+rect(689,171,184,22,ink,8)+
  line("M359 86V495",ink,16)+path("M347 122L95 439H347Z",cream)+
  path("M378 154L589 440H378Z","#ffcb35")+path("M378 307L489 305L528 359H378Z","#fb6d35")+
  path("M362 76L479 104L362 134Z","#f3434f")+
  path("M62 472H663L578 587H168Z","#e73e40")+rect(55,461,612,32,cream,12)+
  repeat(4,i=>dot(220+i*97,535,28,ink)+dot(220+i*97,535,18,"#85e3ff"))+
  line("M44 585Q122 546 202 585T362 585T522 585T682 585","#eefbff",22);
export const seaPictures = makePictures([
  ["Рыбка-клоун",5,3,()=>reef("#7eeee8","#1175c3",0)+fish],
  ["Черепашка",4,4,()=>reef("#89f5fe","#00a998",1)+shadow(502,587,244)+turtle],
  ["Кит и фонтан",6,3,()=>surface(false)+whale],
  ["Крабик",5,4,()=>reef("#69dafa","#3f58b8",0)+shadow(504,566,279)+crab],
  ["Осьминожка",6,4,()=>reef("#3fc9ff","#43358a",1)+shadow(531,603,227)+octopus],
  ["Парусник и маяк",5,5,()=>surface(true)+port],
], "seaPuzzle");
