import {approach,ease,step} from './device-kit.js';
export const stops=[0,2,3.5,5,6.5,8,10.5,12.5,15];
export function stripDown(t){
 const pieces=['back','bolt','shield','battery','flex','strip','cell','board'];
 return Object.fromEntries(pieces.map((id,i)=>[id,step(t,stops[i],stops[i+1])]))
}
// Local +Z is normal to the rear opening. Hold clear before moving sideways;
// the same path in reverse centers each piece before it descends.
export const extraction=u=>({height:1.65*step(u,0,.45),slide:step(u,.55,1)});
// Thin lens: displacement from infinity, scaled by its value at 10 cm.
export function stroke(distanceCm){return .09*9.6/(Math.max(10,distanceCm)-.4)}
export function build(k){
 const {T,group,box,disc,tube,mesh,flow}=k;
 const silver=0x9aaeb7,dark=0x263749,copper=0xb86b35,green=0x1b6655,blue=0x4599ca,gold=0xa28a60;
 const g=group(),mother=group(g),optics=group(mother,[-.735,1.967,.02]),haptic=group(g,[-.74,-2.315,.01]);
 const B=(p,id,x,y,z,w,h,d,c)=>box(p,id,[x,y,z],[w,h,d],c);
 function slab(id,z,w,h,d,c,hole=false){
  const a=w/2,b=h/2,r=.225,path=new T.Shape();
  path.moveTo(-a+r,-b);path.lineTo(a-r,-b);path.quadraticCurveTo(a,-b,a,-b+r);path.lineTo(a,b-r);path.quadraticCurveTo(a,b,a-r,b);
  path.lineTo(-a+r,b);path.quadraticCurveTo(-a,b,-a,b-r);path.lineTo(-a,-b+r);path.quadraticCurveTo(-a,-b,-a+r,-b);
  if(hole){const ring=new T.Path();ring.absarc(-.735,1.967,.449,0,Math.PI*2,true);path.holes.push(ring)}
  return mesh(g,id,new T.ExtrudeGeometry(path,hole?{depth:d-.016,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:5,curveSegments:32}:{depth:d,bevelEnabled:false}),[0,0,z],c)
 }
 const glass=slab('glass',-.265,2.7,5.62,.036,0x9dd2d9);
 glass.material.transparent=true;glass.material.opacity=.13;glass.material.depthWrite=false;
 const touch=slab('touch',-.226,2.63,5.54,.026,0x52aaaa);touch.material.transparent=true;touch.material.opacity=.17;
 const panel=slab('panel',-.195,2.65,5.57,.058,dark);
 slab('frame',-.132,2.74,5.66,.05,silver);
 const back=slab('back',.265,2.705,5.64,.044,0x3d474d,true);
 back.material.roughness=.17;back.material.metalness=.37;
 for(const sign of [-1,1]){
  const x=sign*1.322;
  for(const y of [-2.4,2.4])B(g,'gap',x,y,.07,.092,.074,.378,dark);
  for(const y of [-2.548,2.548])B(g,'frame',x,y,.07,.091,.196,.377,silver);
  B(g,'frame',x,0,.07,.091,4.704,.377,silver);
  if(sign>0)B(g,'frame',0,2.77,.07,2.36,.1,.377,silver);
  else for(const [x,w] of [[-.719,.916],[.4,.278],[.912,.455]])B(g,'frame',x,-2.77,.07,w,.1,.377,silver);
  for(const i of [-1,1])disc(g,'frame',[i*1.198,sign*2.64,.069],.098,.374,silver)
 }
 B(mother,'board',0,1.73,-.036,2.36,1.52,.08,green);
 for(const [id,x,y,w,h] of [['soc',.14,2.139,.59,.55],['ram',.80,2.14,.51,.55],['flash',.219,1.501,.621,.39],['pm',.83,1.49,.34,.35],['rf',-.705,1.28,.65,.236]])B(mother,id,x,y,.066,w,h,.12,dark);
 for(let i=0;i<8;i++)B(mother,'board',-.97+i*.116,1.048,.037,.063,.081,.058,gold);
 const shield=group(g);
 B(shield,'shield',.455,1.875,.201,1.397,1.215,.055,silver);
 B(shield,'graphite',.43,1.91,.154,1.245,1.137,.039,0x384555);
 for(let i=0;i<6;i++)B(shield,'shield',.4,1.65+i*.097,.234,.832,.021,.011,0x788d98);
 const screws=[];
 for(const x of [-.167,1.066])for(const y of [1.36,2.45])screws.push(disc(g,'bolt',[x,y,.248],.052,.036,dark,'z',6));
 const cell=group(g);
 B(cell,'cell',-.16,-.541,.076,1.94,2.69,.217,0x374753);
 B(cell,'cell',-.16,-.541,.194,1.815,2.55,.018,0x4d5e6b);
 for(const side of [-1,1]){
  B(cell,'cell',-.16+side*.884,-.54,.205,.018,2.52,.005,0x34424b);
  B(cell,'cell',-.16,-.54+side*1.25,.205,1.78,.018,.005,0x34424b)
 }
 const strips=[-.72,.41].map(x=>[B(g,'strip',x,-.61,-.06,.206,2.70,.028,0xb39974),B(g,'strip',x,-1.97,.08,.206,.024,.31,0xb39974),B(g,'strip',x,-1.97,.24,.206,.07,.018,0x94693d)]);
 const battery=B(g,'battery',.49,.923,.127,.3,.321,.048,copper);
 const flex=[.912,1.122].map(x=>{
  const cable=group(g);
  B(cable,'flex',0,0,0,.093,3.16,.026,copper);
  for(const sign of [-1,1])B(cable,'flex',0,sign*1.561,-.011,.158,.118,.046,0x171e23);
  return cable
 });
 disc(g,'camera',[0,2.521,-.216],.069,.038,0x112331);
 B(g,'receiver',0,2.664,-.228,.55,.046,.035,0x121e26);
 B(g,'speaker',.79,-2.344,.045,.62,.49,.196,dark);
 B(g,'usb',.041,-2.342,-.019,.649,.61,.097,green);
 B(g,'usb',0,-2.744,.016,.482,.215,.161,silver);
 B(g,'usb',0,-2.854,.016,.382,.026,.089,dark);
 disc(g,'mic',[.62,-2.823,.055],.044,.043,dark,'y');
 B(g,'sim',-1.377,.411,.061,.045,.689,.107,dark);
 for(let y of [.615,1.336])B(g,'key',1.392,y,.06,.052,.469,.106,dark);
 B(optics,'sensor',0,0,.043,.347,.347,.095,0x2d688a);
 const lens=group(optics);disc(lens,'lens',[0,0,.22],.194,.205,dark);
 disc(lens,'lens',[0,0,.327],.162,.022,0x24618a);
 disc(lens,'lens',[-.046,.055,.342],.053,.009,0x70b9cc);
 const winding=[];
 for(let i=0;i<6;i++)winding.push(mesh(lens,'winding',new T.TorusGeometry(.219,.012,8,36),[0,0,.145+i*.025],copper));
 const arms=[];
 for(const i of [-1,1]){
  B(optics,'magnet',0,i*.315,.228,.33,.102,.292,0x477477);
  arms.push([B(optics,'leaf',i*.293,0,.231,.212,.051,.018,gold),i])
 }
 const baffle=mesh(optics,'lens',new T.RingGeometry(.194,.429,96),[0,0,.386],0x101519);
 baffle.material.roughness=.98;
 const trim=mesh(optics,'lens',new T.TorusGeometry(.423,.013,12,112),[0,0,.389],silver);
 trim.material.metalness=.78;
 const rim=mesh(optics,'lens',new T.CylinderGeometry(.43,.43,.36,128,1,true),[0,0,.205],dark);rim.rotation.x=Math.PI/2;
 const half=mesh(optics,'lens',new T.CylinderGeometry(.43,.43,.36,128,1,true,Math.PI/2,Math.PI),[0,0,.205],dark);half.rotation.x=Math.PI/2;
 const mass=group(haptic);
 B(mass,'weight',0,0,.112,.461,.338,.089,silver);
 B(mass,'rotor',0,0,.04,.32,.287,.053,0x4d8290);
 for(let i=0;i<5;i++)mesh(haptic,'stationary',new T.TorusGeometry(.092+i*.019,.009,6,28),[0,0,-.019],copper);
 const springs=[];
 for(const i of [-1,1])for(const j of [-1,1]){
  B(haptic,'spring',i*.439,j*.134,.036,.03,.053,.18,silver);
  const bend=group(haptic,[i*.439,j*.134,.112]);
  tube(bend,'spring',[[0,0,0],[-.061*i,-.06*j,0],[-.13*i,.035*j,0],[-.21*i,0,0]],.015,gold);
  springs.push([bend,i])
 }
 const finger=disc(g,null,[0,0,-.33],.162,.114,0xefbb8d);
 const trace=flow(g,[[0,0,-.28],[.94,.489,-.28],[.94,2.14,-.28],[.14,2.14,-.28],[0,1.32,-.28],[0,.32,-.28]],blue);
 const home=[[3.4,1.25,12]],front=[[0,0,-12]],cam=[[-.22,.11,1.45],[-.735,1.967,.26]],motor=[[-.74,-3.61,1.81],[-.74,-2.315,.1]],spread=[[9.6,2.4,13.5]];
 const s={t:0,to:0,e:0,target:0,mode:'',distance:65,offset:0,vib:0,touch:0,focus:false};
 const busy=()=>s.t!==s.to||s.e!==s.target||!!s.touch||!!s.vib||s.focus||s.offset>0;
 const open=()=>busy()||s.t>0||!!s.target;
 function focus(n){s.mode=n}
 function tap(){if(open())return;s.mode='触摸';s.touch=2.6;return front}
 function tick(dt){
  s.t=approach(s.t,s.to,dt);s.e=approach(s.e,s.target,dt*.81);
  const a=stripDown(s.t),e=ease(s.e),cut=s.mode==='镜头剖切'||s.mode==='振动马达';
  const lift=(o,z,u,delta)=>{
   const opacity=1-step(u,.93,1);
   o.visible=opacity>0;
   o.traverse(n=>{if(n.userData.part&&n.userData.fade!==opacity){n.userData.fade=opacity;n.material.transparent=opacity<1;n.material.opacity=opacity}});
   o.position.z=z+extraction(u).height+e*delta};
  lift(back,.273,a.back,3);back.position.x=extraction(a.back).slide*3.4;back.visible=back.visible&&!cut;
  screws.forEach(o=>{lift(o,.248,a.bolt,2.56);o.rotation.z=a.bolt*19;o.visible=o.visible&&!cut});
  lift(shield,0,a.shield,2.14);shield.position.x=2.35*extraction(a.shield).slide;
  lift(battery,.127,a.battery,1.45);battery.position.x=.49+extraction(a.battery).slide;
  for(const o of flex){lift(o,.054,a.flex,1.21);o.position.x=(o===flex[0]?.912:1.122)+extraction(a.flex).slide*1.75}
  for(const [film,bend,tab] of strips){
   const pull=step(a.strip,.12,.76),exit=step(a.strip,.76,1);
   film.visible=bend.visible=pull<1;film.scale.y=1-pull;film.position.y=-.61-1.35*pull;
   tab.visible=a.strip<1;tab.scale.y=1+pull*30;tab.position.y=-1.97-1.05*pull;tab.position.z=.24+.057*step(a.strip,0,.12)+exit*1.6;bend.scale.z=1+.19*step(a.strip,0,.12);bend.position.z=.08+.029*step(a.strip,0,.12);
  }
  lift(cell,0,a.cell,.752);cell.position.x=-extraction(a.cell).slide*3;
  lift(mother,0,a.board,.68);mother.position.x=extraction(a.board).slide*3;
  glass.position.z=-.265-e*1.74;touch.position.z=-.226-e*1.23;panel.position.z=-.195-e*.65;
  baffle.visible=trim.visible=rim.visible=s.mode!=='镜头剖切';half.visible=!rim.visible;
  s.offset=approach(s.offset,s.focus?stroke(s.distance):0,dt*.095);
  lens.position.z=s.offset;
  for(const [arm,i] of arms){arm.rotation.y=i*Math.atan(s.offset/.212);arm.position.z=.231+s.offset/2;arm.scale.x=Math.hypot(.212,s.offset)/.212}
  winding.forEach(o=>o.material.emissive.setHex(s.focus?0x50200e:0));
  s.vib=approach(s.vib,0,dt);mass.position.x=.079*Math.sin(s.vib*5*Math.PI)*step(s.vib,0,.25)*step(3.6-s.vib,0,.55);
  for(const [bend,i] of springs)bend.scale.x=1-i*mass.position.x/.21;
  s.touch=approach(s.touch,0,dt);
  finger.visible=s.touch>1.3;finger.position.z=-.8+.478*(step(2.6-s.touch,.63,.94)-step(2.6-s.touch,1.04,1.3));
  trace(s.touch<=1.66&&s.touch>.57,(1.66-s.touch)/1.09);panel.material.color.setHex(s.touch>0&&s.touch<=.57?0x458c93:dark)
 }
 function move(to){s.to=to;focus('');return [[3.1,9.4,12.6],[0,-.38,.5]]}
 const stages=['移开后盖','拧下屏蔽罩螺丝','取下屏蔽罩','断开电池排线','断开信号排线','拉出易拉胶条','取出电池','取出主板'];
 return {home,focus,tick,labels:['lens','back','key','usb'],views:{正面:front,背面:home,镜头剖切:cam,振动马达:motor},
 tap:id=>['ph-glass','ph-touch','ph-panel'].includes(id)&&tap(),
 actions:[['拆机演示',()=>move(15),()=>busy()||!!s.target||s.t===15],
 ['下一步',()=>move(stops.find(t=>t>s.t)),()=>busy()||!!s.target||s.t===15],
 ['复位',()=>move(0),()=>s.t===0||s.to===0],['对焦',()=>{s.mode='镜头剖切';s.focus=!s.focus;return cam},()=>!s.focus&&open(),()=>s.focus?'释放对焦':'对焦'],
 ['来电振动',()=>{s.vib=3.6;s.mode='振动马达';return motor},open],['触摸',tap,open],
 ['拆开',()=>{focus('');s.target=1-s.target;return s.target?spread:home},()=>busy()||!!s.t,()=>s.target?'装回':'拆开']],
 sliders:[['物距 ',100,()=>s.distance,x=>s.distance=Math.max(10,x),()=>!s.focus,' cm',10]],
 status:()=>s.to<s.t?'逆序装回':s.t===15?'主板已取出 · 复位后可体验其他功能':s.t||s.to?(busy()?stages[stops.findIndex(t=>t>s.t)-1]+' · 进行中':'已完成：'+stages[stops.indexOf(s.t)-1]+' · 可继续'):s.focus?'对焦 · 近物时镜头向外移动':s.vib?'固定线圈 · 质量块左右往复':s.touch?'触控层 → 处理器 → 显示面板':'从背面拆机，或转到正面轻点屏幕'}
}
