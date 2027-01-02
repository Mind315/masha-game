import { Progress } from "../progress.js";
import { districtMap, plots, heights, slab, rooftop, glazing } from "./district.js";
import { play, tree, svg, repeat, wheel } from "./cityPlay.js";
import { Audio } from "../audio.js";
import { feedback, later, highlight } from "./forest.js";

const cab=`<path d="M16 91V44L48 6H103V95Z" fill="#ffb629"/>
  <path d="M29 46L55 15H89V46Z" fill="#85dafa"/>
  <path d="M32 65H57" stroke="#fff9cd" stroke-width="12"/>`;
const tracks=`<rect x="4" y="106" width="211" height="51" rx="26" fill="#34475c"/>
  ${repeat(5,i=>wheel(28+i*41,132,17))}`;
const scoop=`<path class="bucket-sand" d="M278 147Q276 113 294 114Q304 89 328 118L346 139Z" fill="#ffdb6e" stroke="#975228" opacity="0"/>
  <path d="M330 97L358 117L351 154H285Q282 130 315 123Z" fill="#ff8d26"/>
  <path d="M301 149H345L350 123" fill="none" stroke="#ac571e"/>`;
const digger=`<g stroke="#293b50" stroke-width="5">
  ${tracks}<rect x="12" y="69" width="193" height="43" rx="9" fill="#ffab23"/>
  <path d="M86 89V13H156L177 88Z" fill="#fcb62c"/>
  <path d="M99 24H147L159 71H99Z" fill="#89d6ea"/>
  <path d="M32 84h31m-31 13h31"/>
  <g class="dig-arm">
    <path d="M175 84L223-31L341 116" stroke-width="29" fill="none"/>
    <path d="M175 84L223-31L341 116" stroke="#ffb326" stroke-width="19" fill="none"/>
    <g class="bucket">${scoop}</g>
    <circle cx="223" cy="-31" r="11" fill="#ffe175"/>
  </g></g>`;
const truck=body=>`<g stroke="#263952" stroke-width="5">
  <path d="M12 85H289V108H12Z" fill="#455675"/>${cab}${body}
  ${wheel(57,107)}${wheel(193,107)}${wheel(253,107)}</g>`;
const dump=truck('<g class="dump-load"></g><path d="M103 10H302L275 88H117Z" fill="#f49923"/><path d="M144 27l8 40m40-40v40m48-40-8 40" stroke="#9e6124" stroke-width="10"/>');
const mixer=truck(`<g transform="translate(193 26) rotate(-17)">
  <path d="M-78-25L-41-55H39L82-22V24L36 55H-39L-78 24Z" fill="#fff6de"/>
  <path d="M-49-46L-20 47M-5-49L24 48M40-43L63 26" stroke="#f4712b" stroke-width="19"/></g>
  <path d="M258 9L343 104H322L245 18Z" fill="#687990"/>`);
const crane=`<g stroke="#795020" stroke-width="5">
  <rect x="56" y="41" width="42" height="350" fill="#ffce49"/>
  ${repeat(7,i=>`<path d="M57 ${52+46*i}l40 23-40 23" fill="none"/>`)}
  <rect x="13" y="12" width="666" height="36" rx="6" fill="#ffb624"/>
  ${repeat(15,i=>`<path d="M${18+44*i} 13l22 33 22-33" fill="none"/>`)}
  <rect x="46" y="60" width="77" height="58" rx="6" fill="#94def1" stroke-width="9"/>
  <path d="M23 398H138" stroke="#34435c" stroke-width="26"/></g>`;
const door=`<rect x="-39" y="-51" width="78" height="105" rx="5" fill="#895235" stroke="#593823" stroke-width="6"/>
  <rect x="-25" y="-37" width="50" height="38" fill="#93d4ee"/><circle cx="20" cy="21" r="7" fill="#ffe665"/>`;
const base=`<rect x="138" y="374" width="490" height="36" rx="7" fill="#8d939d" stroke="#48546a" stroke-width="6"/>`;

export const Construction={
  icon:svg(digger,"-4 -57 376 225"),
  start(area,complete) {
    const {stage,tools,scene,say,button,drag,wrong,step}=play(area,this);
    const progress=i=>step(i,["🚜","🚛","🏗️","🏠","🌳","🌙"]);
    let {homes,draft}=Progress.getState().district;
    let lot,style,floors,panels,paint,roof;
    function checkpoint(phase,floor=0,collected){
      draft={lot,phase,floor,paint,roof,collected};
      Progress.saveDistrict(homes,draft);
    }
    function begin(i){
      lot=i;
      style=homes.length;
      floors=heights[style];
      panels=Array.from({length:floors*4},(_,j)=>[202+j%4*120,337-Math.floor(j/4)*76]);
      paint=draft?.paint;
      roof=draft?.roof;
      Audio.click();
      switch(draft?.phase){
        case "pour":return pour();
        case "paint":return palette(false);
        case "lift":return lift(draft.floor);
        case "roof":return palette(true);
        case "windows":return decorate(false);
        case "garden":return decorate(true);
        case "lights":return evening();
        default:return dig();
      }
    }
    function district(night=false){
      const full=homes.length===plots.length;
      step(homes.length,plots.map(()=>"🏠"));
      scene(districtMap(homes,night),night);
      plots.forEach(([x,y],i)=>{
        if(homes.some(home=>home.lot===i)||draft&&draft.lot!==i)return;
        const b=button(draft?"Продолжить стройку":"Участок "+(i+1),draft?"⛑️":"+",()=>begin(i),x,y,155);
        b.className="plot";
      });
      if(full){
        say("Квартал готов!","Какой красивый квартал! Все пять домов готовы!",".district-reward");
        button("Получить звезду","⭐",complete).className="district-reward";
        button("Новый квартал","↻",()=>{
          tools.replaceChildren();
          say("Новый квартал?","Начать новый квартал вместо этого?");
          button("Оставить дома","✕",()=>district(night));
          button("Начать заново","✓",()=>{
            homes=[];
            Progress.saveDistrict(homes);
            district();
          });
        });
      }else{
        const voice=draft?"Продолжим стройку! Нажми на каску.":homes.length?
          "Дом готов! Выбери свободный участок для следующего дома.":"Построим целый квартал! Выбери участок со знаком плюс.";
        say(draft?"Продолжить стройку":`Мой квартал · ${homes.length}/5`,voice,".plot");
        const info=document.createElement("div");
        info.className="district-info";
        const n=heights[homes.length];
        info.textContent=`🏗️ ${n} ${n<5?"этажа":"этажей"}`;
        tools.append(info);
      }
      button(night?"День":"Ночь",night?"☀️":"🌙",()=>district(!night));
    }
    function finish(){
      homes=[...homes,{lot,style,paint,roof}];
      draft=null;
      Progress.saveDistrict(homes);
      if(homes.length===plots.length)Progress.complete("construction");
      progress(6);
      say("Дом готов!");
      feedback("Какой красивый дом получился!",()=>district(homes.length===plots.length),1600);
    }
    function dig(){
      progress(0);
      const positions=[[357,91],[586,84],[421,230],[633,244],[348,383],[563,372]];
      scene(`<rect width="720" height="480" fill="#eac184"/>
        <path d="M-25 316H238Q268 316 268 278V55M269 276V482" fill="none" stroke="#d7a563" stroke-width="84"/>
        <path d="M0 301H226M0 330H226M255 460V55M282 460V55" stroke="#c38e50" stroke-width="10" stroke-dasharray="5 8"/>
        ${repeat(70,i=>`<ellipse cx="${(i*129)%716}" cy="${(i*83)%469}" rx="${3+i%5}" ry="3" fill="#ac713842"/>`)}
        ${[2,460].map(y=>`<g transform="translate(0 ${y})"><rect width="720" height="18" fill="#fff1cd"/><path d="M0 9H720" stroke="#ee6843" stroke-width="18" stroke-linecap="butt" stroke-dasharray="33 29"/></g>`).join("")}
        <g transform="translate(20 49) scale(.8)">
          <rect y="12" width="172" height="85" rx="8" fill="#a55337"/>
          <rect width="172" height="83" rx="8" fill="#ef7545" stroke="#903b31" stroke-width="5"/>
          ${repeat(7,i=>`<path d="M${14+i*23} 9v49" stroke="#c35838" stroke-width="8"/>`)}
          <rect x="14" y="46" width="66" height="30" fill="#86d4eb" stroke="#fff6da" stroke-width="5"/>
          <rect x="104" y="31" width="42" height="62" fill="#435969"/><circle cx="136" cy="63" r="4" fill="gold"/>
        </g>
        ${repeat(3,i=>`<g transform="translate(${42+i*58} 405)"><path d="M-15 0L0-39L15 0Z" fill="#f35f24" stroke="#9e462b" stroke-width="3"/><path d="M-7-15H7" stroke="white" stroke-width="7"/><path d="M-19 0H19" stroke="#514b4c" stroke-width="8"/></g>`)}
        ${positions.map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${i%2?-1:1} 1)">
          <ellipse cy="23" rx="50" ry="12" fill="#87533055"/>
          <g class="sand-pile">
            <path d="M-49 20Q-39-8-24-9Q-6-48 18-21Q25-10 34-8L49 20Q12 36-49 20Z" fill="#f6a437" stroke="#975228" stroke-width="5"/>
            <path d="M-41 16L-22-5Q-4-42 15-18L-3-13L-13 6Z" fill="#ffe18b"/>
            <path d="M0 20L13-2L23 10L32 6L41 17Z" fill="#cf762a"/>
            <circle cx="-24" cy="15" r="4" fill="#a95c32"/><circle cx="12" cy="-10" r="3" fill="#ad6326"/>
          </g></g>`).join("")}
        <g class="dump-truck"><ellipse cx="113" cy="334" rx="104" ry="12" fill="#75492b55"/>
          <g transform="translate(7 239) scale(.71)">${dump}</g></g>
        <g class="sand-stream" visibility="hidden" fill="#ffc143" stroke="#df882a" stroke-width="3">
          ${repeat(9,i=>`<circle cx="${148+i%3*8}" cy="195" r="${4+i%4}" style="animation-delay:-${i*.07}s"/>`)}
        </g>
        <g class="site-machine" transform="translate(270 324)">
          <g class="site-facing"><ellipse cy="10" rx="50" ry="8" fill="#76432555"/>
            <g transform="scale(.43) translate(-110 -132)">${digger}</g>
          </g>
        </g>`);
      const machine=stage.querySelector(".site-machine"),facing=machine.firstElementChild;
      const arm=machine.querySelector(".dig-arm"),bucket=machine.querySelector(".bucket");
      const sand=machine.querySelector(".bucket-sand"),stream=stage.querySelector(".sand-stream");
      const mounds=stage.querySelectorAll(".sand-pile");
      const cargo=stage.querySelector(".dump-load");
      const haul=button("Самосвал","",unload,113,283,224);
      haul.className="cp-clear haul";
      const meter=document.createElement("div");
      meter.className="sand-count";
      const preview=document.createElement("div");
      preview.className="scoop-preview";
      preview.innerHTML=svg(`<g stroke="#293b50" stroke-width="5">${scoop}</g>`,"269 83 99 82");
      tools.append(preview,meter);
      function fillBucket(full){
        sand.style.opacity=full?1:0;
        preview.classList.toggle("full",full);
      }
      // Older drafts used twelve pile indices. Keep the number of completed trips.
      const saved=draft?.collected??[];
      const collected=saved.some(i=>i>=positions.length)
        ? positions.slice(0,saved.length).map((_,i)=>i) : saved.slice();
      let count=collected.length,busy=false,loaded=false,machineX=270,laneY=324;
      const piles=positions.map(([x,y],i)=>{
        const pile=button("Песок "+(i+1),"",()=>collect(i),x,y,104);
        pile.className="cp-clear dirt";
        return pile;
      });
      function showLoad(){
        const height=count*48/positions.length;
        cargo.innerHTML=`<path d="M107 13Q144 ${3-height} 174 ${3-height}T232 ${4-height*.75}L295 14Z" fill="#ffca55" stroke="#a86326" stroke-width="4"/>`;
        meter.textContent=`${count}/${positions.length}`;
      }
      function ready(){
        if(count===positions.length){
          say("Отвези песок","Самосвал полон! Нажми на него, чтобы он отвёз песок.",".haul");
          haul.disabled=false;
          haul.onclick=()=>{
            haul.remove();Audio.whoosh();
            stage.querySelector(".dump-truck").classList.add("leaving");
            later(pour,950);
          };
          return;
        }
        busy=false;
        haul.disabled=true;
        piles.forEach(p=>p.disabled=false);
        meter.textContent=`${count}/${positions.length}`;
        say("Собери песок",count?"Выбери следующую кучку песка!":"Построим дом! Нажми на любую кучку песка. Экскаватор наберёт песок в ковш!",".dirt");
      }
      function travel(x,y,lane,left,done){
        const pose=`translate(${x}px,${y}px)`;
        const from=machine.style.transform||"translate(270px,324px)";
        // Follow the access road, then the gap between two rows of sand.
        const via=`translate(266px,${lane}px)`;
        const keyframes=[{transform:from}];
        if((left?machineX:x)>340)keyframes.push({transform:via,offset:left ? .66 : .34});
        keyframes.push({transform:pose});
        machine.animate(keyframes,{duration:860,easing:"ease-in-out"});
        machineX=x;
        machine.style.transform=pose;
        facing.style.transform=left?"scaleX(-1)":"scaleX(1)";
        machine.classList.add("rolling");
        Audio.whoosh();
        later(()=>{machine.classList.remove("rolling");done();},870);
      }
      function collect(i){
        if(busy||loaded)return;
        busy=true;
        piles.forEach(p=>p.disabled=true);
        const [x,y]=positions[i];
        laneY=y+51;
        travel(x-91,laneY,laneY,false,()=>{
          arm.style.rotate="-28deg";
          bucket.style.rotate="-12deg";
          later(()=>{
            Audio.railClack();
            mounds[i].classList.add("collected");
            piles[i].remove();
            collected.push(i);
            bucket.style.rotate="19deg";
            fillBucket(true);
            arm.style.rotate="-49deg";
          },380);
          later(()=>{
            busy=false;loaded=true;
            haul.disabled=false;
            say("Нажми на самосвал",count?"":"Ковш полон! Нажми на самосвал, чтобы высыпать песок в кузов.",".haul");
          },820);
        });
      }
      function unload(){
        if(busy||!loaded)return;
        busy=true;
        haul.disabled=true;
        arm.style.rotate="-30deg";
        travel(265,241,laneY,true,()=>{
          bucket.style.rotate="-83deg";
          later(()=>{
            fillBucket(false);
            stream.setAttribute("visibility","visible");
            Audio.railClack();
            count=collected.length;
            checkpoint("dig",0,collected.slice());
            showLoad();
          },270);
          later(()=>{
            stream.setAttribute("visibility","hidden");
            bucket.style.rotate="0deg";
            arm.style.rotate="-40deg";
            loaded=false;
            ready();
          },760);
        });
      }
      for(const i of collected){
        piles[i].remove();
        mounds[i].remove();
      }
      if(count)showLoad();
      ready();
    }
    function pour(){
      checkpoint("pour");
      progress(1);
      scene(`<g transform="translate(45 144) scale(1.3)">${mixer}</g>
      <path id="cement" stroke="#90969b" stroke-width="21" fill="none"/>
      <rect x="61" y="347" width="598" height="81" rx="12" fill="#805534"/>`);
      say("Залей фундамент","Залей фундамент. Нажимай на пустые секции.",".pour-cell:enabled");
      let count=0;
      for(let i=0;i<4;i++){
        const slot=button("Фундамент","＋",()=>{
          if(stage.classList.contains("pouring"))return;
          stage.classList.add("pouring");
          const stream=stage.querySelector("#cement");
          stream.setAttribute("d",`M480 277Q483 326 ${144+144*i} 382`);
          Audio.gulp();
          later(()=>{
            stream.removeAttribute("d");stage.classList.remove("pouring");
            slot.textContent="✓";slot.disabled=true;
            if(++count===4)later(()=>palette(false),650);
          },520);
        },144+144*i,387,136);
        slot.className="pour-cell";
      }
    }
    // The crane follows the active floor. Zoom out for the finished facade.
    function block(i){
      const [x,y]=panels[i];
      return `<g transform="translate(${x} ${y})">${slab(style,paint)}</g>`;
    }
    const zoom=()=>Math.min(1,362/(floors*76+108));
    const fit=art=>`<g transform="translate(382 375) scale(${zoom()}) translate(-382 -375)">${art}</g>`;
    const walls=()=>base+fit(repeat(panels.length,block));
    const house=()=>walls()+fit(`<g transform="translate(382 ${375-floors*76})">${rooftop(style,roof)}</g>`);
    function palette(top){
      checkpoint(top?"roof":"paint");
      progress(top?3:2);
      scene(top?walls():base+crane);
      const prompt=top?"Выбери цвет крыши":"Выбери цвет стен";
      say(prompt,prompt+"!");
      for(const [name,color] of Object.entries(top?{Красная:"#ed594a",Синяя:"#3865a7",Зелёная:"#23876a",Сиреневая:"#a55bd2"}:
        {Жёлтый:"#ffd663",Розовый:"#ffa5ae",Бирюзовый:"#6fd9ca",Оранжевый:"#f7a16b"})){
        const b=button(name,"",()=>{
          if(top){roof=color;decorate(false);}
          else {paint=color;lift();}
          Audio.click();
        });
        b.style.background=color;
      }
    }
    function lift(floor=0){
      checkpoint("lift",floor);
      const shift=Math.max(0,floor-2)*76;
      let index=floor*4,column=1,busy=false;
      scene(crane+`<g transform="translate(0 ${shift})">${base}<g id="walls">${repeat(index,block)}</g></g><g id="hook"></g>`);
      const title=()=>`Этаж ${floor+1}/${floors} · Плита ${index%4+1}/4`;
      const hook=stage.querySelector("#hook");
      function update(){
        const [x,y]=panels[index];
        const from=panels[column][0];
        hook.innerHTML=`<rect x="${x-55}" y="${y+shift-33}" width="110" height="66" fill="#fff8" stroke="#174161" stroke-width="6" stroke-dasharray="10 10"/>
          <g class="cp-cable"><path d="M${from} 38V59" stroke="#284461" stroke-width="8"/>
          <rect x="${from-21}" y="29" width="42" height="26" rx="7" fill="#374b61"/>
          <g transform="translate(${from-x} ${95-y})">${block(index)}</g></g>`;
        say(title(),"",column===index%4?".lower":column<index%4?".east":".west");
      }
      function move(d){
        if(busy)return;
        column=Math.max(0,Math.min(3,column+d));
        Audio.click();update();
      }
      button("Влево","←",()=>move(-1)).className="west";
      const down=button("Опустить","↓",()=>{
        if(busy)return;
        if(column!==index%4){wrong(down);return;}
        busy=true;
        const distance=panels[index][1]+shift-95;
        hook.querySelector(".cp-cable g").animate([{translate:"0 0"},{translate:`0 ${distance}px`}],{duration:690,fill:"forwards"});
        hook.querySelector("path").animate([{scale:"1 1"},{scale:`1 ${(distance+19)/21}`}],{duration:690,fill:"forwards"});
        later(()=>{
          stage.querySelector("#walls").insertAdjacentHTML("beforeend",block(index));
          Audio.railClack();hook.innerHTML="";
          index++;
          if(index===panels.length){checkpoint("roof");return later(()=>palette(true),550);}
          if(index%4===0){
            tools.replaceChildren();
            Audio.correct();
            checkpoint("lift",floor+1);
            const voice=floors!==3?"Этаж готов! Нажми на грузовик, чтобы привезти ещё четыре плиты.":floor===0?"Первый этаж готов! Нажми на грузовик, чтобы привезти ещё четыре плиты.":
              "Второй этаж готов! Нажми на грузовик, чтобы привезти последние четыре плиты.";
            say(`Этаж ${floor+1} готов!`,voice,".next-panels");
            const shipment=truck(repeat(4,j=>`<rect x="107" y="${6+j*19}" width="185" height="18" rx="4" fill="${paint}"/>`));
            button("Привезти четыре плиты",svg(shipment,"0 -4 300 145"),()=>{
              tools.replaceChildren();
              Audio.whoosh();
              stage.querySelector("svg").insertAdjacentHTML("beforeend",`<g class="panel-truck"><g transform="translate(0 345) scale(.9)">${shipment}</g></g>`);
              later(()=>lift(floor+1),1450);
            }).className="next-panels";
            return;
          }
          busy=false;update();
        },700);
      });
      down.className="lower";
      button("Вправо","→",()=>move(1)).className="east";
      update();
      say(title(),floor?"":"Передвигай кран стрелками. Когда деталь над своим местом, нажми вниз!",".west");
    }
    const windowRow=(row)=>panels.slice(4*row,4*row+4).map(([x,y],j)=>row===0&&j===1?"":
      `<g transform="translate(${x} ${y}) scale(.67)">${glazing(style)}</g>`).join("");
    function fitted(){
      const item=(x,y,art,type)=>`<g class="fixture ${type}" transform="translate(${x} ${y}) scale(.67)">${art}</g>`;
      if(style===0)return fit(panels.map(([x,y],i)=>i===1?item(x,y,door,"entry"):item(x,y,glazing(style),"windows")).join(""));
      return fit(repeat(floors,row=>`<g class="fixture windows">${windowRow(row)}</g>`)+item(...panels[1],door,"entry"));
    }
    const trees=()=>tree(74,392,.61)+tree(657,403,.55);
    function decorate(garden){
      checkpoint(garden?"garden":"windows");
      progress(garden?4:3);
      scene(house()+(garden?fitted()+`<g class="plant">${tree(74,392,.61)}</g><g class="plant">${tree(657,403,.55)}</g>`:fitted()));
      const targets=[...stage.querySelectorAll(garden?".plant":".fixture")];
      targets.forEach(t=>t.style.opacity=".24");
      const title=garden?"Посади деревья рядом с домом":"Поставь окна и дверь на свои места";
      say(title,!garden&&style?"Перетащи окна на каждый этаж и поставь дверь!":title+"!",".cp-tools button:enabled");
      let left=targets.length;
      const pane=button(garden?"Дерево":"Окно",garden?svg(tree(140,292),"0 0 280 310"):svg(glazing(style),"-55 -55 110 110"));
      function use(item,slots){
        drag(item,stage,({clientX:x,clientY:y})=>{
          // Select the nearest eligible row when touch margins overlap.
          let slot,distance=Infinity;
          for(const candidate of slots){
            const b=candidate.getBoundingClientRect();
            const d=Math.hypot(x-b.left-b.width/2,y-b.top-b.height/2);
            if(x>=b.left-14&&x<=b.right+14&&y>=b.top-14&&y<=b.bottom+14&&d<distance){
              slot=candidate;distance=d;
            }
          }
          if(!slot){item.disabled=false;highlight(slots[0]);return;}
          slot.style.opacity=1;
          slots.splice(slots.indexOf(slot),1);
          item.disabled=!slots.length;
          if(!--left)later(()=>garden?evening():decorate(true),600);
        });
      }
      use(pane,targets.filter(t=>!t.classList.contains("entry")));
      if(!garden)use(button("Дверь",svg(door,"-50 -58 100 116")),[stage.querySelector(".entry")]);
    }
    function evening(){
      checkpoint("lights");
      progress(5);
      scene(house()+fitted()+trees(),true);
      say("Зажги свет",style?"Наступил вечер. Нажми на каждый этаж, чтобы зажечь свет!":"Наступил вечер. Зажги свет во всех окнах!",".lamp");
      const windows=stage.querySelectorAll(".windows");
      let remaining=windows.length;
      windows.forEach((group,i)=>{
        const [x,y]=style?[382,337-i*76]:panels[i===0?0:i+1];
        const light=button(style?"Этаж "+(i+1):"Окно","",()=>{
          light.remove();Audio.chirp();
          group.querySelectorAll(".pane").forEach(p=>p.setAttribute("fill","#ffdb48"));
          if(!--remaining)finish();
        },x,375+(y-375)*zoom(),76);
        light.className="lamp";
        if(style){
          light.style.width=480*zoom()/7.2+"%";
          light.style.height=76*zoom()/4.8+"%";
        }
      });
    }
    district();
  },
};
