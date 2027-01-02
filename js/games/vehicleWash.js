import { svg } from "./cityPlay.js";
import { Audio } from "../audio.js";
import { later } from "./forest.js";

export function scrub(area,stage,spray,spots,hit,draw,hide){
  let pointer=null,contact=null,active=true;
  function stop(){
    pointer=null;
    contact=null;
    hide();
  }
  function apply(spot){
    hit(spot);
    if(!spot.level)contact=null;
  }
  // A quick pass counts once. Holding counts only complete seconds.
  function leave(){
    const old=contact;
    contact=null;
    if(old && !old.ticked)apply(old.spot);
  }
  function enter(spot){
    const current={spot,ticked:false};
    contact=current;
    function tick(){
      if(contact!==current)return;
      current.ticked=true;
      apply(spot);
      if(contact===current)later(tick,1000);
    }
    later(tick,1000);
  }
  function aim(e){
    if(pointer!==e.pointerId)return;
    const rect=stage.getBoundingClientRect();
    const x=(e.clientX-rect.left)*720/rect.width,y=(e.clientY-rect.top)*480/rect.height;
    draw(x,y);
    let nearest=null,distance=58;
    for(const spot of spots){
      if(!spot.level)continue;
      const d=Math.hypot(x-spot.x,y-spot.y)-(contact?.spot===spot?9:0);
      if(d<distance){nearest=spot;distance=d;}
    }
    if(nearest===(contact?.spot??null))return;
    leave();
    if(nearest && active)enter(nearest);
  }
  area.onpointerdown=e=>{
    if(pointer!==null || e.button!==0 || e.target.closest(".hydrant"))return;
    if(!spray.contains(e.target) && !stage.contains(e.target))return;
    pointer=e.pointerId;
    area.setPointerCapture(pointer);
    aim(e);
  };
  area.onpointermove=aim;
  area.onpointerup=e=>{if(pointer===e.pointerId){leave();stop();}};
  area.onpointercancel=area.onlostpointercapture=e=>{if(pointer===e.pointerId)stop();};
  return ()=>{
    active=false;
    stop();
    area.onpointerdown=area.onpointermove=area.onpointerup=area.onpointercancel=area.onlostpointercapture=null;
  };
}

export function washVehicle(area,{stage,tools,button},positions,done){
  const sponge=button("Губка","🧽");
  const dirt=svg(`<g fill="#83452c"><path d="M22 30C4 8 37 2 43 20C54 33 65 0 76 16S66 34 85 39S96 69 75 66C59 63 81 94 58 92S47 70 30 81S4 65 20 57C30 46 2 48 7 36Q10 29 22 30"/>
    <circle cx="87" cy="82" r="6"/><circle cx="10" cy="17" r="5"/><circle cx="50" cy="7" r="4"/></g>
    <path d="M25 35Q29 19 44 31T69 29Q63 43 82 48Q89 59 64 58Q48 62 57 77Q35 55 23 68Q38 49 25 35" fill="#b67242"/>
    <path d="M32 36Q40 37 42 43M57 46L61 43" stroke="#efb875" stroke-width="6"/>`,"0 0 100 100");
  const spots=positions.map(([x,y],i)=>{
    const el=button("Грязь",dirt,null,x,y,98);
    el.className="cp-clear wash-mark";
    el.firstChild.style.rotate=i*71+"deg";
    el.dataset.dirt=3;
    return {el,x,y,level:3};
  });
  const foam=button("Губка","🧽",null,0,0,86);
  foam.className="cp-clear cp-foam";
  foam.hidden=true;
  function draw(x,y){
    foam.hidden=false;
    foam.style.left=x/7.2+"%";
    foam.style.top=y/4.8+"%";
  }
  let remaining=spots.length;
  const disconnect=scrub(area,stage,sponge,spots,spot=>{
    spot.el.dataset.dirt=--spot.level;
    Audio.gulp();
    if(spot.level)return;
    spot.el.className="cp-clear cp-shine";
    spot.el.textContent="✨";
    later(()=>spot.el.remove(),650);
    if(--remaining)return;
    disconnect();
    tools.replaceChildren();
    done();
  },draw,()=>foam.hidden=true);
}
