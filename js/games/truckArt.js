// Local axes: X points towards the cab, Y across the chassis and Z up.
const poly = (points, fill, extra = "") => `<polygon points="${points.join(" ")}" fill="${fill}" ${extra}/>`;
const seq = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join("");
const turn = Math.PI * 2;

export function truck(angle, color, cargo = "", night = false) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const point = (x,y,z) => [x*c-y*s,(x*s+y*c)*.63-z*.777].map(n=>Math.round(n*10)/10);
  const face = (points, fill, opacity = 1) => poly(points.map(p=>point(...p)),fill,`opacity="${opacity}"`);
  function box(x,y,z,l,w,h,paint) {
    const X=x+l,Y=y+w,Z=z+h;
    const a=s>0?X:x,b=c>0?Y:y;
    const side=[[x,b,z],[X,b,z],[X,b,Z],[x,b,Z]];
    const end=[[a,y,z],[a,Y,z],[a,Y,Z],[a,y,Z]];
    const top=[[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]];
    return face(side,paint)+face(end,paint)+face(end,"#0c294d",.21)+
      face(top,paint)+face(top,"#fff9cf",.25);
  }
  function tire(x,y) {
    const rim = (r,offset) => Array.from({length:16},(_,i)=>
      point(x+Math.cos(turn*i/16)*r,y+offset,10+Math.sin(turn*i/16)*r));
    const offset = c>0 ? 4 : -4;
    return poly(rim(10,-offset),"#14243a")+poly(rim(10,0),"#1c3049")+
      poly(rim(10,offset),"#26344a")+poly(rim(6,offset),"#bcd3de")+poly(rim(3,offset), "#536a80");
  }
  const side = c>0?1:-1;
  const wheels = y => [-42,-21,0,33].map(x=>tire(x,y)).join("");
  const cab = box(12,-21,14,39,42,18,color) +
    box(12,-20,32,34,40,17,"#184363") +
    box(12,-20.3,32,5,40.6,17,color)+
    box(41,-20.3,32,3,40.6,17,color)+
    face([[19,side*20.4,47],[39,side*20.4,47],[39,side*20.4,44],[19,side*20.4,37]],"#7ed2ed")+
    box(10,-22,49,38,44,5,color)+
    (s>0 ? box(46,-17,35,1,34,12,"#72bedc")+
    box(51,-11,19,1,22,9,"#273c51")+
    [-19,12].map(y=>box(51,y,20,2,7,6,"#fff49a")).join("")+
    box(48,-23,10,6,46,6,"#e3edf2"):"");
  const parcel = cargo ? box(-41,-15,21,39,30,23,"#d18a4d")+box(-26,-15,21,8,30,24,"#ffdc84") : "";
  const bed = box(-51,-22,15,60,44,5,"#f8aa2c")+
    box(-50,-20,20,58,40,2,"#995331")+
    box(-51,-22*side-(side<0?3:0),20,60,3,12,"#ee9219")+
    `<g class="dispatch-box">${parcel}</g>`+
    box(-51,-22,20,4,44,13,"#ffb32f")+
    box(-51,side>0?19:-22,19,60,3,14,"#ffb329")+
    [-48,-31,-14,4].map(x=>box(x,side>0?22:-24,18,3,2,16,"#dc7915")).join("");
  const [u,v]=point(-21,0,62);
  return `<svg viewBox="-76 -93 152 152" aria-hidden="true">
    <ellipse rx="53" ry="18" cy="4" fill="#082344" opacity=".22" transform="rotate(${angle*180/Math.PI})"/>
    ${night ? face([[46,-15,4],[114,-37,4],[114,37,4],[46,15,4]],"#fff2a1",.5):""}
    <g stroke="#142d47" stroke-width=".75" stroke-linejoin="round">
      ${wheels(-side*20)}${box(-52,-20,9,101,40,7,"#254259")}
      ${s>0?bed+cab:cab+bed}${wheels(side*21)}
    </g>
    ${cargo?`<text class="dispatch-box" x="${u}" y="${v+9}" font-size="32" text-anchor="middle">${cargo}</text>`:""}
  </svg>`;
}

function building(x,y,scale,roof,garage=false) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="4" cy="3" rx="60" ry="20" fill="#215549" opacity=".25"/>
    <path d="M-43-48H28V8H-43Z" fill="#fff1ce"/>
    <path d="M28-48L46-61V-5L28 8Z" fill="#d39a67"/>
    <path d="M-49-43L-33-71H22L34-43Z" fill="${roof}"/>
    <path d="M34-43L22-71L40-85L52-57Z" fill="#793c45"/>
    <path d="M-33-71L-15-85H40L22-71Z" fill="${roof}"/>
    <path d="M-33-71L-15-85H40L22-71Z" fill="white" opacity=".28"/>
    <path d="M-47-43H32" stroke="#fff9cd" stroke-width="4"/>
    ${garage?`<rect x="-33" y="-33" width="52" height="41" rx="3" fill="#153d55"/>
      <path d="M-31-28H18M-31-19H18" stroke="#7392a8" stroke-width="6"/>
      <text x="-20" y="-47" font-size="27">🔧</text>`:`
      <rect x="-15" y="-17" width="15" height="25" rx="2" fill="#905645"/>
      <path d="M-36-17h13m30 0h13" stroke="#68b8d5" class="dispatch-glass" stroke-width="18"/>
      <path d="M-36-17h13m30 0h13" stroke="#fff" stroke-width="2"/>`}
  </g>`;
}

function tree(x,y,size) {
  return `<g transform="translate(${x} ${y}) scale(${size})">
    <ellipse rx="19" ry="8" fill="#23664f" opacity=".36"/>
    <path d="M0 0V-26" stroke="#75452f" stroke-width="6"/>
    <ellipse cy="-27" rx="18" ry="21" fill="#238460"/>
    <ellipse cx="-4" cy="-32" rx="15" ry="17" fill="#57b94c"/>
    <ellipse cx="-8" cy="-39" rx="8" ry="7" fill="#90db58"/>
  </g>`;
}

// Transpose the same junctions when the phone turns, including mid-trip.
export function town(width,height) {
  const tall=height>width;
  const cols=tall?3:4, rows=tall?4:3;
  const dx=width*.69/(cols-1),dy=height*.68/(rows-1);
  const unit=Math.min(dx,dy*1.22);
  const road=.36*unit;
  const pos=(i,j)=>[width*.195+i*dx-j*width*.08/(rows-1),height*.19+j*dy];
  const points=Array.from({length:12},(_,id)=>tall?pos(Math.floor(id/4),id%4):pos(id%4,Math.floor(id/4)));
  const paths=seq(cols,i=>`M${pos(i,-1)}L${pos(i,rows)}`)+seq(rows,j=>`M${pos(-1,j)}L${pos(cols,j)}`);
  const lots=seq(rows-1,j=>seq(cols-1,i=>{
    const [x,y]=pos(i+.5,j+.5);
    const k=j*(cols-1)+i;
    const scale=unit/195;
    if (k===2) return `<ellipse cx="${x}" cy="${y}" rx="${dx*.27}" ry="${dy*.26}" fill="#f3db96"/>
      <ellipse cx="${x}" cy="${y}" rx="${dx*.245}" ry="${dy*.22}" fill="#49bdd6"/>
      <path d="M${x-dx*.12} ${y}h${dx*.1}m5 5h${dx*.1}" stroke="#c3ffff" stroke-width="3"/>`+
      tree(x+dx*.21,y+dy*.21,scale);
    return tree(x-dx*.22,y-dy*.02,scale)+
      building(x,y+dy*.15,scale,["#dd5344","#2d97b9","#e27945","#ec8844","#8965bc","#338899"][k])+
      tree(x+dx*.22,y+dy*.21,scale*.86);
  }));
  const edges=seq(14,i=>tree(width*(i+.4)/14,height*.065,unit/245)+
    tree(width*(i+.4)/14,height*1.03,unit/225));
  const garage=building(points[0][0],points[0][1]+unit*.08,unit/156,"#dc4c36",true);
  const svg=`<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
    <rect width="100%" height="100%" fill="#a6d875"/>
    ${seq(170,i=>`<circle cx="${width*((i*43)%179)/179}" cy="${height*((i*i*73)%181)/181}" r="${unit*.015}" fill="#72b455"/>`)}
    <g fill="none">${["#74ac5b","#e9dcc2","#586674"].map((color,i)=>`<path d="${paths}" stroke="${color}" stroke-width="${road*(1.34-i*.17)}"/>`).join("")}
    <path d="${paths}" stroke="white" opacity=".8" stroke-width="${road*.045}" stroke-dasharray="${road*.36} ${road*.32}"/></g>
    ${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${road*.68}" fill="#586674"/>`).join("")}
    ${edges}${lots}${garage}
  </svg>`;
  return {svg,points,unit};
}
