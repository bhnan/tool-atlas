import {approach,ease,step} from './device-kit.js';
export const angle=v=>Math.max(0,Math.min(v,135));
export function keyState(p){
 const h=.098-.064*ease(p);
 return {h,tilt:Math.asin(h/.285),gap:Math.max(0,h-.038)}
}
export function bottom(t){return {bolt:step(t,0,1),cover:step(t,1,2.6),plug:step(t,2.6,3.6)}}
export function build(k){
 const {T,group,box,rounded,disc,tube,flow,mesh}=k;
 const silver=0x9aa6ad,dark=0x20313e,green=0x246457,gold=0x84765d,coral=0xb86b35;
 const base=group(),lid=group(base,[0,.328,-1.76]),shell=group(base),keys=group(base),inside=group(base);
 const B=(g,id,x,y,z,w,h,d,c)=>box(g,id,[x,y,z],[w,h,d],c);
 const covers=[],cable=[];
 const sectionWall=mesh(base,'hinge',new T.CylinderGeometry(.103,.103,.68,40,1,true,-Math.PI/2,Math.PI),[-2.16,.328,-1.76],0x455662);
 sectionWall.rotation.z=Math.PI/2;
 const back=B(lid,'lid',0,.104,1.88,6,.084,3.52,silver);
 // In section, cut away the rear skin over the hinge rather than covering the flex at 135°.
 const cutBack=B(lid,'lid',0,.104,2.12,6,.084,3.04,silver);
 const screen=B(lid,'display',0,.042,1.87,5.69,.04,3.19,dark);
 for(const i of [-1,1]){
  B(lid,'bezel',i*2.925,.027,1.88,.15,.07,3.52,dark);
  if(i>0)B(lid,'bezel',0,.027,3.55,5.7,.07,.16,dark);
  // The lower bezel has two pockets for the moving leaves.
  const lip=B(lid,'bezel',i*2.67,.027,.19,.36,.07,.16,dark);if(i<0)covers.push(lip);
  // Interleaved knuckles: fixed inner half, rotating outer half.
  for(const moving of [false,true]){
   const parent=moving?lid:base,x=i*(moving?2.33:1.99),y=moving?0:.328,z=moving?0:-1.76;
   for(const a of [0,Math.PI]){
    const sleeve=mesh(parent,'hinge',new T.CylinderGeometry(.103,.103,.34,40,1,true,a-Math.PI/2,Math.PI),[x,y,z],moving?0x516876:0x364d58);
    sleeve.rotation.z=Math.PI/2;
    if(i<0) covers.push(sleeve)
   }
   for(const end of [-1,1])mesh(parent,'hinge',new T.RingGeometry(.064,.103,32),[x+end*.17,y,z],silver).rotation.y=Math.PI/2
  }
  B(base,'hinge',i*1.99,.19,-1.76,.32,.07,.16,0x526671);
  const leaf=B(lid,'hinge',i*2.33,.027,.1865,.32,.07,.167,silver);
  leaf.userData.leaf=true;
  B(base,'deck',i*2.79,.1955,-.415,.42,.181,1.81,silver);
  B(base,'deck',i*2.925,.303,.09,.15,.034,3.48,silver);
 }
 const lower=B(lid,'bezel',0,.027,.19,4.34,.07,.16,dark);
 lower.material.transparent=true;
 disc(lid,'camera',[0,-.003,3.55],.051,.01,0x6488ad,'y');
 // The cable bends inside the stationary and display end caps, not outside the hinge.
 covers.push(B(base,'hinge',-1.71,.242,-1.76,.22,.36,.17,0x526671),
   B(lid,'hinge',-2.59,0,.015,.18,.142,.21,silver));
 cable.push(tube(base,'flex',[[-1.68,.0845,-1.668],[-1.68,.15,-1.76],[-1.68,.305,-1.76],[-1.75,.328,-1.76],[-1.82,.328,-1.76]],.025,gold));
 cable.push(tube(lid,'flex',[[-1.82,0,0],[-2.4,0,0],[-2.51,0,0],[-2.59,0,.025],[-2.59,.04,.275]],.025,gold));
 // Split the palm rest around the recessed trackpad.
 for(const side of [-1,1])B(base,'deck',side*1.997,.1955,1.15,2.006,.181,1.064,silver);
 B(base,'deck',0,.1955,.554,6,.181,.128,silver);
 rounded(base,'deck',[0,.1955,1.756],[6,.181,.148],.043,silver);
 B(base,'deck',0,.18,1.15,1.988,.15,1.064,silver);
 B(base,'pad',0,.267,1.15,1.988,.024,1.064,0x2b333a);
 B(base,'deck',0,.1955,-1.48,6,.181,.32,silver);
 // Cable passage between the logic board and the hollow hinge cap.
 B(base,'deck',-2.38,.13,-1.73,1.24,.05,.18,silver);
 B(base,'deck',.7,.13,-1.73,4.6,.05,.18,silver);
 B(base,'deck',0,.303,1.77,5.7,.034,.12,silver);
 B(base,'pad',0,.28,1.15,1.96,.004,1.036,0x7c8e9a);
 const power=disc(base,'power',[2.73,.286,-1.01],.066,.005,0x2b333a,'y');
 // A section through the front row exposes one complete switch.
 const keyX=.215,keyZ=.305;
 const other=group(keys);
 for(let i=0;i<5;i++)for(let j=0;j<12;j++){
  const active=i===4&&j===6;
  const key=group(active?keys:other,[(j-5.5)*.43,0,keyZ+(i-4)*.36]);
  const cap=rounded(key,'cap',[0,.27,0],[.392,.03,.32],.007,dark);
  B(key,'cap',-.073,.295,-.065,.092,.005,.013,0xb3c9ce).userData.legend=true;
  // Two nested U-shaped links, with a pivot on each side of the silicone dome.
  B(key,'contact',0,.099,0,.414,.022,.346,0x2b333a);
  for(const y of [.114,.125])B(key,'contact',0,y,0,.41,.008,.342,0x2b333a);
  const arms=[];
  for(const side of [-1,1]){
   const pivot=disc(key,'arm',[0,0,side*.109],.013,.057,gold);
   const links=[-1,1].map(sign=>{
    const z=side*(.109+sign*.011);
    const arm=B(key,'arm',0,0,z,.285,.014,.018,silver);
    const pins=[-1,1].map(dir=>disc(key,'arm',[0,0,z],.01,.019,0x344353));
    return {sign,arm,pins}
   });
   arms.push({pivot,links})
  }
  const dome=mesh(key,'dome',new T.CylinderGeometry(.039,.066,1,24),[0,.195,0],0xd6d3cb,.78);
  dome.material.metalness=0;dome.material.roughness=.94;
  const contact=B(key,'contact',0,.154,0,.124,.01,.12,gold);
  B(key,'contact',0,.134,0,.124,.01,.12,dark);
  [-1,1].forEach(i=>B(key,'arm',0,.13,i*.109,.332,.002,.042,dark));
  function press(v){
   const {h,tilt,gap}=keyState(v),top=.149+h;
   cap.position.y=top+.015;key.children[1].position.y=cap.position.y+.017;
   for(const {pivot,links} of arms){
    pivot.position.y=.139+h/2;
    for(const {sign,arm,pins} of links){
     arm.rotation.z=sign*tilt;arm.position.y=pivot.position.y;
     pins.forEach((pin,j)=>{pin.position.x=(j?1:-1)*sign*.1425*Math.cos(tilt);pin.position.y=.139+j*h})
    }
   }
   contact.position.y=.144+gap*.26;
   dome.scale.y=top-contact.position.y-.005;dome.position.y=top-dome.scale.y/2;
   dome.scale.x=dome.scale.z=1+.22*v;contact.material.emissive.setHex(gap===0?0x14bd83:0)
  }
  press(0);if(active)key.userData.press=press
 }

 const active=keys.children.find(o=>o.userData.press);
 B(inside,'board',-.5,.056,-.835,4.65,.057,1.7,green);
 const chip=B(inside,'cpu',-.2,-.016,-.88,.68,.087,.62,dark);
 for(let i=0;i<4;i++)B(inside,'ram',-1.56+i*.24,-.018,-.45,.18,.09,.46,dark);
 B(inside,'slot',-2.49,-.011,-1.27,.14,.075,.39,dark);
 B(inside,'ssd',-1.65,-.009,-1.27,1.54,.067,.36,0x286586);
 B(inside,'wifi',1.23,-.016,-.42,.56,.083,.53,0x5f9386);
 for(let i=0;i<2;i++)tube(inside,'antenna',[[1.45,-.072,-.36-i*.12],[1.81,-.07,-.8],[1.69+i*.04,-.06,-1.73]],.016,gold);
 // The copper shoe meets the underside of the CPU package at y = -.0595.
 const shoe=B(inside,'pipe',-.2,-.0795,-.88,.51,.04,.5,coral);
 const pipe=[[-.2,-.131,-.88],[.6,-.131,-1.08],[.98,-.131,-1.4],[1.55,-.131,-1.54],[2.69,-.131,-1.54]];
 const tubes=pipe.slice(1).map((p,i)=>tube(inside,'pipe',[pipe[i],p],.041,coral));
 const fins=Array.from({length:16},(_,i)=>B(inside,'fin',1.96+i*.052,-.012,-1.56,.026,.156,.37,silver));
 // Centrifugal impeller, increasing scroll radius and tangential rear outlet.
 const scroll=group(inside,[2.36,-.021,-.79]),rotor=group(scroll);
 disc(rotor,'fan',[0,.059,0],.39,.016,0x51636d,'y',48);
 disc(rotor,'fan',[0,0,0],.129,.11,dark,'y');
 for(let i=0;i<28;i++){
  const vane=group(rotor);vane.rotation.y=i*Math.PI/14;
  B(vane,'fan',.274,0,0,.219,.102,.026,i?silver:gold).rotation.y=-.33
 }
 const arc=t=>{const r=.414+.105*t,a=Math.PI*(1.5-1.5*t);return [r*Math.cos(a),r*Math.sin(a)]};
 for(let j=0;j<50;j++){
  const [x,z]=arc(j/50),[u,w]=arc((j+1)/50);
  B(scroll,'fan',(x+u)/2,0,(z+w)/2,Math.hypot(u-x,w-z)+.003,.158,.03,dark).rotation.y=-Math.atan2(w-z,u-x)
 }
 B(scroll,'fan',.519,0,-.295,.03,.158,.59,dark);
 B(scroll,'fan',-.21,0,-.414,.42,.158,.03,dark);
 B(scroll,'fan',-.42,0,-.5,.03,.158,.172,dark);
 const shroud=mesh(scroll,'fan',new T.RingGeometry(.354,.426,64),[0,-.079,0],dark);
 shroud.rotation.x=Math.PI/2;
 const pack=group(inside);
 for(let i=-1;i<=1;i++){
  B(pack,'cell',i*1.486,-.024,.9,1.45,.239,1.51,0x384651);
  B(pack,'cell',i*1.486,-.148,.9,1.29,.009,1.29,0x485965)
 }
 const plug=B(inside,'battery',0,-.044,.1,.36,.08,.3,gold);
 for(let i of [-1,1])B(inside,'speaker',i*2.62,-.016,.99,.46,.195,1.42,dark);
 for(let [z,d] of [[-.88,.4],[-.2,.24]]){
  B(inside,'port',-2.904,-.018,z,.16,.16,d,silver);B(inside,'port',-2.99,-.018,z,.02,.092,d-.08,dark)
 }
 disc(inside,'port',[-2.937,-.016,.22],.084,.14,dark,'x');
 // Bottom opening beneath the impeller.
 B(shell,'base',-.65,-.225,0,4.7,.073,3.64,silver);
 B(shell,'base',2.35,-.225,.84,1.3,.073,1.96,silver);
 B(shell,'base',2.35,-.225,-1.6,1.3,.073,.44,silver);
 for(let i=0;i<12;i++)B(shell,'base',1.77+i*.106,-.225,-.76,.04,.064,1.24,silver);
 for(const i of [-1,1])B(shell,'base',i*2.97,-.043,1.1,.06,.292,1.37,silver);
 rounded(shell,'base',[0,-.043,1.79],[6,.292,.06],.026,silver);
 B(shell,'base',2.97,-.043,-.75,.06,.292,2.1,silver);
 for(const [z,d] of [[-1.45,.7],[-.495,.34],[.03,.19]])B(shell,'base',-2.97,-.043,z,.06,.292,d,silver);
 const screws=[];
 for(let x of [-2.83,0,2.83])for(let z of [1.68,-1.68])screws.push(disc(base,'screw',[x,-.275,z],.067,.035,dark,'y',6));
 // Thin the lower enclosure around the deck datum without deforming the lid or hinge.
 const tray=group(base,[0,.105*(1-.55),0]);tray.scale.y=.55;
 tray.add(shell,inside,...screws);
 for(const o of k.meshes)if(['nb-lid','nb-deck','nb-base'].includes(o.userData.part)){
  o.material.roughness=.39;o.material.metalness=.48
 }
 const current=flow(tray,[[0,-.17,.9],[0,-.132,.03],[.17,-.145,-.34],[-.2,-.185,-.88]],0xf78626);
 const route=[[2.31,-.68,-.79],[2.31,-.14,-.79],[2.52,-.07,-.9],[2.62,-.055,-1.32],[2.62,-.05,-2.52]];
 const air=flow(tray,route,0x349fe1);
 const jet=Array.from({length:5},()=>{const a=new T.ArrowHelper(new T.Vector3(0,0,-1),new T.Vector3(),.224,0x2a9ff9,.11,.083);tray.add(a);return a});
 const duct=new T.CatmullRomCurve3(route.map(v=>new T.Vector3(...v)));
 const s={angle:110,p:0,t:0,to:0,on:false,heat:0,section:false,explode:0,target:0};
 const home=[[4.5,5.6,12],[0,1.25,-.5]],under=[[1,-9,3],[0,0,0]],thermal=[[1.14,-6.6,.18],[1.14,0,-1.04]],keycam=[[.29,.265,1.035],[keyX,.189,keyZ]];
 function tick(dt){
  s.t=approach(s.t,s.to,dt);s.explode=approach(s.explode,s.target,dt);
  const e=ease(s.explode),a=bottom(s.t);
  lid.rotation.x=-s.angle*Math.PI/180;
  shell.position.y=-1.85*a.cover-1.7*e;
  screws.forEach(o=>{o.position.y=-.275-.6*a.bolt-2*e;o.rotation.y=-a.bolt*16;o.visible=a.bolt<1&&!s.on&&!s.section});
  plug.position.z=.1+.27*a.plug;plug.position.y=-.044-.22*a.plug;pack.position.y=-e*.84;
  keys.position.y=.016+e*.86;inside.position.y=-e*.47;active.children[0].material.color.setHex(s.section?0x347d80:dark);other.visible=!s.section;
  for(const child of base.children)if(child!==keys&&!screws.includes(child))child.visible=!s.section;
  for(const o of covers)o.visible=!s.section&&!s.hinge;
  lower.material.opacity=s.hinge?.17:1;lower.material.depthWrite=!s.hinge;
  back.visible=!s.hinge;cutBack.visible=!!s.hinge;
  sectionWall.visible=!!s.hinge&&!s.section;
  for(const o of cable)o.visible=sectionWall.visible;
  if(s.p>0)s.p=approach(s.p,0,dt);
  active.userData.press(step(1.65-s.p,0,.58)-step(1.65-s.p,.92,1.65));
  if(!s.p)active.userData.press(0);
  s.clock=(s.clock||0)+dt;s.heat=approach(s.heat,s.on?4:0,dt*1.55);
  const live=s.on&&s.heat>.1;
  power.position.y=.286-(s.on?.002:0);
  current(live&&!s.section,s.clock*.75);air(live&&!s.section,s.clock);
  jet.forEach((arrow,i)=>{
   arrow.visible=live&&!s.section;
   if(arrow.visible){const u=(s.clock*.55+i/jet.length)%1;arrow.position.copy(duct.getPointAt(u));arrow.setDirection(duct.getTangentAt(u))}
  });
  if(live)rotor.rotation.y=(rotor.rotation.y+dt*9)%(2*Math.PI);
  screen.material.color.setHex(live?0x52a9ba:0x20313e);
  shell.visible=s.t<2.6&&!s.on&&!s.section&&!s.thermal;chip.material.emissive.setRGB(.7*step(s.heat,0,1),.08,0);
  shoe.material.emissive.setRGB(.36*step(s.heat,.15,1.16),.068,0);
  for(const [i,o] of [...tubes,...fins].entries())o.material.emissive.setRGB(.81*step(s.heat,.45+Math.min(i,4)*.55,1.35+Math.min(i,4)*.55),.042,0);
 }
 const busy=()=>s.t!==s.to||s.explode!==s.target||!!s.p,locked=()=>busy()||!!s.t||!!s.target;
 const focus=n=>{
  s.section=n==='按键剖切';s.hinge=n==='转轴';s.thermal=n==='热管';

 };
 return {home,tick,focus,get callouts(){return s.thermal?['cpu','pipe','fan','fin']:s.hinge?['flex']:[]},labels:['display','hinge','cap','pad'],views:{正面:[[0,6,11],[0,1.3,-.45]],转轴:[[-2.25,.175,-3.28],[-2.16,.31,-1.76]],按键剖切:keycam,热管:thermal},
 sliders:[['屏幕 ',135,()=>s.angle,x=>s.angle=angle(x),()=>busy()||!!s.target,'°']],
 actions:[['按键',()=>{focus('按键剖切');s.p=2.28;return keycam},()=>locked()||s.angle<30],
 ['拆底壳',()=>{focus();s.to=s.to?0:3.6;return s.to?under:home},()=>busy()||s.on||!!s.target,()=>s.to?'接回电池并装回':'拆底壳'],
 ['开机散热',()=>{focus(s.on?null:'热管');s.on=!s.on;return s.on?thermal:home},locked,()=>s.on?'关机':'开机散热'],
 ['拆开',()=>{focus();s.target=1-s.target;return s.target?[[5,7,14]]:home},()=>busy()||!!s.t||s.on||s.angle<60,()=>s.target?'装回':'拆开']],
 status:()=>s.t?(s.t<1?'底壳螺丝':s.t<2.6?'底壳滑离':s.t<3.6?'电池排线移动':'电池已断开 · 查看主板和硬盘'):s.on?'隐藏底壳观察 · 橙色供电，热管逐段升温，蓝色气流从底部向后排出':s.hinge?'转轴剖切 · 移除部分外盖，露出轴内排线':s.section?'剪刀脚 · 触点接通时亮起':s.angle<60?'打开屏幕至 60° 可拆开':'拖动滑块调节屏幕，或选择下方动作'}
}
