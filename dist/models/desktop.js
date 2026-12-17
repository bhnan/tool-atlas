import {approach,step,ease} from './device-kit.js';
export function pose(t){
 const at=(a,b)=>step(t,a,b);
 return {lever:at(0,.6)-at(3.1,3.6),plate:at(.6,1.25)-at(2.55,3.1),cpu:at(1.25,2.55),
 paste:at(3.6,4.1),cool:at(4.15,5.25),mount:at(5.25,5.8),
 clips:at(5.8,6.2)-at(7.35,7.7),ram:at(6.2,7.35),ssd:at(7.8,8.7),flat:at(8.7,9.25),
 screw:at(9.25,9.8),gpu:at(9.85,11),lock:at(11,11.35),bracket:at(11.35,11.85),
 cables:[0,1,2].map(i=>at(11.85+i*.55,12.4+i*.55)),panel:at(13.5,15)}
}
export function canStart(s){return s.t===15&&!s.mode&&!s.explode&&!s.target&&s.side===1&&s.cover===1}
export function build(k){
 const {T,group,box,rounded,disc,mesh,fan,tube,flow}=k;
 const body=group(),steel=0x566578,trim=0xb1c1c5,dark=0x233344,teal=0x206452,gold=0xa38a56,cu=0xb86b35;
 const B=(id,p,d,c=steel)=>box(body,id,p,d,c);
 // X: rear to front, Y: up, Z: out through the removable side.
 const home=[[9.6,2.7,9.6]],front=[[12.8,0,0]],wide=[[-14,5,11],[0,-.2,1.8]],cpuView=[[-1,1.65,3],[-.68,1.12,-.5]];
 const fascia=group(body),grille=group(body),supply=group(body);
 B('case',[0,0,-1.12],[4.62,5.22,.12]);
 B('case',[0,2.56,0],[4.68,.12,2.36]);
 // Form a real opening in the floor instead of drawing a black disk.
 for(const [x,w] of [[-2.115,.45],[.875,2.93]])B('case',[x,-2.56,0],[w,.12,2.36]);
 for(const z of [-.915,.915])B('case',[-1.24,-2.56,z],[1.3,.12,.53]);
 for(let i=-10;i<=10;i++){
  B('filter',[-1.24+i*.06,-2.584,0],[.012,.012,1.3],steel);
  B('filter',[-1.24,-2.597,i*.06],[1.3,.012,.012],steel)
 }
 for(const x of [-2.28,2.28])for(const z of [-1.025,1.04])B('case',[x,0,z],[.12,5.05,.12]);
 for(const x of [-2,2])for(const z of [-.93,.93])B('case',[x,-2.71,z],[.41,.18,.32],dark);
 // Rear wall is assembled from strips around the four openings.
 const rear=(y,z,h,w,c=steel)=>B('case',[-2.28,y,z],[.09,h,w],c);
 rear(2.27,0,.46,2);rear(.294,0,.388,2);rear(-1.46,0,.1,2);
 rear(1.264,-.548,1.552,.036);rear(1.264,.94,1.552,.08);
 rear(-.66,-.83,1.51,.28);rear(-.66,.91,1.51,.14);
 for(const z of [-.938,-.592])B('io',[-2.29,1.264,z],[.102,1.552,.05],trim);
 for(let j=0;j<6;j++)B('io',[-2.29,.574+j*.272,-.765],[.102,.096,.3],trim);
 for(let j=0;j<5;j++){
  const y=.71+j*.272;
  B('board',[-2.13,y,-.763],[.50,.17,.287],dark);
  B('board',[-2.39,y,-.763],[.028,.081,.201],j===4?gold:0x468fba)
 }
 for(const y of [-.086,-1.085,-1.301]){
  B('blank',[-2.304,y,.07],[.057,.187,1.50],trim);
  for(let j=0;j<7;j++)B('blank',[-2.335,y,-.492+j*.18],[.012,.064,.095],dark)
 }
 for(const y of [-.193,-.975])rear(y,.07,.023,1.5);
 for(const i of [-1,1])rear(-2.006,i*.951,.99,.076);
 // Rear grille and front intake mesh lift off before the fans leave axially.
 for(let i=-8;i<=8;i++){
  box(grille,'grille',[-2.355,1.264+i*.087,.185],[.035,.027,1.44],steel);
  box(grille,'grille',[-2.36,1.264,.185+i*.087],[.035,1.55,.022],steel)
 }
 for(let i=-12;i<=12;i++)box(fascia,'face',[2.377,-.294,i*.085],[.04,4.19,.031],dark);
 for(let i=0;i<38;i++)box(fascia,'face',[2.398,-2.39+i*.113,0],[.027,.0168,2.16],steel);
 for(const z of [-1.08,1.08])box(fascia,'face',[2.382,0,z],[.074,5.04,.102],dark);
 box(fascia,'face',[2.38,2.13,0],[.075,.64,2.16],steel);
 box(fascia,'face',[2.38,-2.445,0],[.075,.11,2.16],dark);
 for(const [z,w] of [[.758,.314],[.327,.241]]){
  box(fascia,'face',[2.453,2.13,z],[.025,.17,w],trim);
  box(fascia,'face',[2.47,2.13,z],[.016,.099,w-.05],dark)
 }
 disc(fascia,'face',[2.451,2.13,-.074],.075,.038,dark,'x');
 for(let i=0;i<3;i++)B('board',[-1.54,-.88-.15*i,-.755],[.49,.073,.083],dark);
 for(let j=0;j<2;j++)for(let i=0;i<14;i++)B('board',[-1.1+i*.061,1.79+j*.17,-.745],[.042,.095,.103],j?trim:dark);
 for(const x of [-1.15,-.93,-.71,-.49])disc(body,'board',[x,.39,-.721],.072,.157,trim);
 const btn=disc(fascia,'button',[2.445,2.13,-.686],.077,.042,0x2b333a,'x');
 const panel=box(body,'panel',[0,0,1.22],[4.6,5.06,.065],0x92bac2,.14);
 const rims=[-1,1].flatMap(i=>[B('panel',[i*2.26,0,1.22],[.065,5.08,.07],steel),B('panel',[0,i*2.5,1.22],[4.6,.07,.07],steel)]);
 B('board',[-.38,.5,-.84],[3.05,3.8125,.08],teal);
 for(const x of [-1.84,-.36,1.065])for(const y of [-1.33,.13,2.33]){
  disc(body,'post',[x,y,-.95],.048,.22,gold,'z',6);disc(body,'screw',[x,y,-.77],.047,.06,trim,'z',6)
 }
 for(let i=0;i<10;i++){B('board',[-1.64,1.98-i*.14,-.73],[.24,.09,.14],dark);B('board',[-1.35,1.98-i*.14,-.72],[.14,.08,.16],trim)}
 for(let i=0;i<18;i++)B('board',[-.9+i*.075,-1,-.79],[.018,.46,.012],0x559579);
 for(let i=0;i<8;i++)B('pins',[.48+i*.066,-1.24,-.72],[.03,.04,.16],gold);
 B('socket',[-.68,1.12,-.735],[.91,.91,.13],dark);
 const cpu=group(body,[-.68,1.12,-.61]);
 box(cpu,'cpu',[0,0,0],[.74,.74,.12],trim);
 for(const g of [cpu,body])disc(g,g===cpu?'cpu':'socket',g===cpu?[-.31,-.31,.067]:[-1.115,.69,-.66],.055,.014,gold,'z',3);
 const plate=group(body,[-.68,1.56,-.54]);
 for(let i of [-1,1]){
  box(plate,'plate',[i*.374,-.44,0],[.091,.89,.04],steel);
  box(plate,'plate',[0,-.44+i*.39,0],[.67,.095,.04],steel)
 }
 const lever=group(body,[-.18,1.58,-.5]);box(lever,'lever',[0,-.49,0],[.045,1.04,.05],gold);box(lever,'lever',[-.06,-1,0],[.15,.046,.05],gold);
 B('socket',[-.225,.6,-.565],[.045,.045,.18]);
 const paste=disc(body,'paste',[-.68,1.12,-.53],.086,.04,0xe4e1c9);
 const cooler=group(body,[-.68,1.12,-.51]);
 box(cooler,'base',[0,0,.055],[.62,.62,.11],cu);
 for(let i=-1;i<=1;i++)tube(cooler,'pipe',[[.21,i*.275,.082],[.60,i*.275,.124],[.63,i*.275,.238],[.409,i*.275,.314],[.409,i*.275,.937]],.035,cu);
 for(let i=0;i<12;i++)box(cooler,'fin',[0,0,.26+i*.055],[1.06,1,.032],trim);
 const bolts=[];
 for(const i of [-1,1]){box(cooler,'mount',[0,i*.55,.1],[.85,.115,.085],steel);bolts.push(disc(cooler,'screw',[0,i*.55,.2],.05,.13,gold,'z',6))}
 const fans=[fan(cooler,'fan',[0,0,1.065],.52)];
 const ram=[],clips=[];
 for(let x of [.31,.72]){
  const r=group(body,[x,1.2,-.64]);ram.push(r);
  for(let i of [-1,1]){
   B('slot',[x+i*.061,1.2,-.7],[.045,1.81,.2],dark);
   const c=group(body,[x,1.2+i*.962,-.7]);clips.push([c,i]);box(c,'clip',[0,0,.14],[.15,.085,.31],gold)
  }
  box(r,'ram',[0,0,.27],[.063,1.79,.46],0x215368);
  for(let [y,len] of [[-.53,.72],[.39,.98]])box(r,'ram',[0,y,0],[.05,len,.08],gold);
  B('slot',[x,1.065,-.65],[.075,.048,.1],trim);
  for(let j=0;j<4;j++)box(r,'dram',[.06,-.66+j*.43,.28],[.065,.32,.27],dark)
 }
 B('m2',[.55,-.1,-.69],[.15,.32,.22],dark);
 const ssd=group(body,[.475,-.1,-.64]);box(ssd,'ssd',[-.66,0,0],[1.32,.29,.06],0x355075);
 for(let i=0;i<3;i++)box(ssd,'ssd',[-.23-i*.38,0,.055],[.3,.235,.05],dark);
 const screw=disc(body,'ssd-screw',[-.79,-.1,-.56],.057,.1,gold,'z',6);
 B('pcie',[-.79,-.55,-.705],[1.92,.14,.19],dark);
 const latch=group(body,[.23,-.55,-.65]);box(latch,'lock',[0,0,.105],[.1,.15,.21],gold);
 const gpu=group(body,[0,-.55,-.58]);
 box(gpu,'gpu-board',[-.64,0,.75],[2.88,.065,1.35],teal);box(gpu,'gpu-board',[-.79,0,.05],[1.79,.055,.1],gold);
 box(gpu,'gpu',[-.66,-.1,.78],[.68,.135,.66],dark);
 box(gpu,'sink',[-.6485,-.188,.74],[2.302,.041,1.15],trim);
 for(let i=0;i<40;i++)box(gpu,'sink',[-1.789+i*.0585,-.32,.74],[.0395,.224,1.15],trim);
 for(const side of [-1,1]){
  rounded(gpu,'shroud',[-.6485,-.361,.74+side*.605],[2.41,.393,.06],.019,0x2b333a);
  rounded(gpu,'shroud',[-.6485+side*1.19,-.361,.74],[.05,.393,1.16],.016,0x2b333a)
 }
 fans.push(fan(gpu,'gpu-fan',[-.65,-.51,.76],.52,'y'));
 box(gpu,'bracket',[-2.153,-.03,.65],[.079,.76,1.46],steel);
 // The bracket flange seats against the rear expansion rail; the screw enters from the side.
 box(gpu,'bracket',[-2.108,.328,1.412],[.19,.28,.06],trim);
 for(let j=0;j<2;j++){
  const z=.42+j*.59;
  box(gpu,'bracket',[-2.143,-.24,z],[.07,.175,.403],trim);
  box(gpu,'bracket',[-2.187,-.24,z],[.031,.119,.326],dark);
  box(gpu,'bracket',[-2.207,-.24,z],[.012,.028,.276],gold)
 }
 B('case',[-2.121,-.133,.764],[.26,.112,.072]);
 const fix=disc(body,'screw',[-2.061,-.14,.853],.048,.105,gold,'z',6);
 // Side-loaded PSU: the fan sits below the PSU, not on the service side.
 box(supply,'psu',[-1.24,-1.92,0],[1.91,.713,1.79],dark);
 for(let i=0;i<9;i++)box(supply,'psu',[-2.215,-2.245+.072*i,.336],[.042,.026,.94],trim);
 box(supply,'psu',[-2.217,-1.98,-.526],[.044,.357,.53],trim);
 box(supply,'psu',[-2.247,-1.98,-.526],[.029,.284,.445],dark);
 for(const z of [-.66,-.53,-.4])box(supply,'psu',[-2.268,z===-.53?-1.93:-2.04,z],[.026,.08,.029],gold);
 fans.push(fan(supply,'psu-fan',[-1.24,-2.369,0],.595,'y'));
 for(const y of [-1.28,.815])fans.push(fan(body,'case-fan',[2.12,y,0],.84,'x'));
 fans.push(fan(body,'case-fan',[-2.13,1.264,.185],.662,'x'));
 const ends=[[1,1.27,-.52],[-1.39,2.22,-.52],[.61,-.55,.95]];
 const wires=ends.map((p,i)=>{
  const id=['atx','eps','aux'][i],g=group(body);
  const pts=[[-.25,-2+i*.12,.4],...[[[1.37,-1,.4],[1.44,1.23,.16]],[[.15,-1.64,-.91],[1.24,-1.36,-.94],[1.29,1.97,-.94],[1.15,2.32,-.94],[.89,2.36,-.93],[-1.18,2.36,-.91],[-1.4,2.34,-.71]],[[.95,-1.48,.85],[.98,-.7,1.04]]][i],p];
  tube(g,id,pts,.052,dark);box(g,id,p,[.18,i?.21:.54,.21],steel);return [g,flow(body,pts,0xff8415)]
 });
 const screen=box(body,null,[-3.9,.2,0],[2.39,1.55,.15],dark);box(body,null,[-3.9,-.8,0],[.12,.48,.1],steel);box(body,null,[-3.9,-1.08,0],[1,.08,.43],steel);
 const display=box(body,null,[-3.9,.2,.09],[2.24,1.4,.04],0x152333);
 // Keep the traces on the board, then follow the graphics card to the rear port.
 const route=new T.CurvePath();
 const points=[[-.44,-.1,-.565],[.72,-.1,-.565],[.72,1.2,-.565],[.72,1.48,-.565],[-.68,1.48,-.565],[-.68,1.12,-.565],[-.68,-.55,-.565],[-.68,-.5,.43],[-2.06,-.5,.43],[-2.06,-.79,.43],[-2.62,-.79,.43],[-3.9,.2,.18]].map(p=>new T.Vector3(...p));
 const traces=points.slice(1).map((p,i)=>{
  const line=new T.LineCurve3(points[i],p);route.add(line);
  return mesh(body,null,new T.TubeGeometry(line,1,.024,10,false),[0,0,0],0x298fff)
 });
 const pulse=mesh(body,null,new T.SphereGeometry(.056,12,8),[0,0,0],0x298fff);
 function signal(active,t){
  for(const o of [...traces,pulse]){
   o.visible=active;o.material.depthTest=false;o.renderOrder=5;o.material.transparent=true
  }
  pulse.material.emissive.setHex(0x77ceff);pulse.renderOrder=6;
  if(active)pulse.position.copy(route.getPoint(t%1))
 }
 const instruction=flow(body,[[.72,-1.24,-.61],[.36,-1.39,.03],[-.25,-1.83,.44]],0xff8415);
 // Each arrow moves along a streamline. The supply has an independent intake.
 const air=[
  [[2.83,.82,0],[1.6,.86,.45],[.22,1.1,.88],[-.68,1.12,.82],[-.68,1.12,-.31],[-1.44,1.26,.11],[-2.75,1.264,.185]],
  [[2.81,-1.28,0],[1.31,-1.28,.1],[.04,-1.32,.71],[-.68,-1.27,.76],[-.66,-.72,.76],[-1.53,.24,.69],[-2.69,1.21,.2]],
  [[-1.24,-3.3,0],[-1.24,-2.48,0],[-1.24,-1.97,.09],[-1.7,-1.97,.31],[-2.91,-1.97,.34]]
 ].map((pts,i)=>{
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const arrows=Array.from({length:i===2?4:8},()=>{const o=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(),.37,i===2?0x1689ce:0x14b4af,.16,.105);body.add(o);return o});
  return (active,t)=>arrows.forEach((o,j)=>{
   o.visible=active;if(!active)return;
   const u=(t*1.46/path.getLength()+j/arrows.length)%1;
   o.position.copy(path.getPointAt(u));o.setDirection(path.getTangentAt(u))
  })
 });
 const under=[[],[]];
 const s={t:15,mode:'',explode:0,target:0,power:false,side:1,cover:1,time:0};
 function tick(dt){
  if(s.mode==='back'||s.mode==='assemble'){
   const back=s.mode==='back';s.t=approach(s.t,back?0:15,dt*(back?5:1));if(s.t===0)s.mode='assemble';if(s.t===15)s.mode=''
  }
  s.explode=approach(s.explode,s.target,dt*.44);s.cover=approach(s.cover,s.side,dt*1.5);
  const a=pose(s.t),e=ease(s.explode);
  const off=step(e,0,.18),unplug=step(e,.14,.32),release=step(e,.29,.48);
  const clear=step(e,.47,.76),out=step(e,.71,1),unclip=step(e,.31,.45);
  function lift(g,z,d,v,travel){g.visible=v>0||e>0;g.position.z=z+d*(1-v)+travel}
  lever.rotation.x=-1.79*(a.lever+step(e,.51,.61));
  plate.rotation.x=-1.76*(a.plate+step(e,.61,.72));
  lift(cpu,-.61,1.4,a.cpu,2.18*out);
  paste.visible=a.paste>0&&e<.33;paste.scale.setScalar(a.paste);
  lift(cooler,-.51,1.95,a.cool,3.69*step(e,.34,.86));
  fans[0].parent.position.z=1.065+.71*out;
  bolts.forEach(b=>{b.rotation.z=(a.mount-release)*12;b.position.z=.2+.24*(1-a.mount+release)});
  ram.forEach((r,i)=>lift(r,-.64,1.32,a.ram,(2.41+i*.41)*clear));
  clips.forEach(([c,i])=>c.rotation.x=-i*(a.clips+unclip)*.51);
  ssd.visible=a.ssd>0;ssd.rotation.y=.48*(1-a.flat);
  ssd.position.set(.475-.6*(1-a.ssd),-.1,-.64+.312*(1-a.ssd)+3.1*clear);
  lift(screw,-.56,.6,a.screw,3.8*release);screw.rotation.z=(a.screw-release)*16;
  lift(gpu,-.58,1.6,a.gpu,2.85*clear);
  fans[1].parent.position.y=-.51-.413*out;latch.rotation.y=.82*(1-a.lock+unclip);
  lift(fix,.896,.42,a.bracket,3.51*release);fix.rotation.z=(a.bracket-release)*13;
  supply.position.x=.084;supply.position.z=4.71*step(e,.35,.72);
  fans[2].parent.position.y=-2.369-.614*out;
  fascia.position.x=1.58*step(e,.17,.58);grille.position.x=-1.48*step(e,.17,.58);
  fans[3].parent.position.x=fans[4].parent.position.x=2.12+1.15*clear;
  fans[5].parent.position.x=-2.13-1.16*clear;
  under[0]=[-.53,-5.25,4.65-1.62*clear];under[1]=[-.53,-.99-.27*out,.18+2.85*clear];
  const side=a.panel*ease(s.cover)*(1-off);
  for(const o of [panel,...rims]){o.visible=side>.001;o.position.z=(o===panel?1.22:1.24)+2*(1-side);o.material.opacity=(o===panel?.14:1)*side;o.material.transparent=true;o.material.depthWrite=false}
  s.time=s.power?s.time+dt:0;const live=s.time>.58;instruction(s.power&&!live,s.time/.58);
  btn.position.x=2.445-.017*Math.sin(Math.PI*Math.min(1,s.time/.42));
  wires.forEach(([g,f],i)=>{g.visible=a.cables[i]>0&&unplug<1;g.position.z=(1-a.cables[i]+unplug)*.18;f(live,s.time*.65)});
  fans.forEach((r,i)=>{if(live)r.rotation.z=(r.rotation.z+dt*8*(i===1||i===2?-1:1))%(2*Math.PI)});
  air.forEach(update=>update(live,s.time));
  signal(live&&s.time>1.1,(s.time-1.1)*.32);
  display.material.color.setHex(s.time>4.23?0x55b7df:0x152333);
  for(const o of [screen,...body.children.filter(q=>q.position.x===-3.9)])o.visible=s.power
 }
 const busy=()=>!!(s.mode||s.target||s.explode||s.power||s.cover!==s.side);
 const stages=[[.6,'抬起压杆'],[1.25,'翻开压板'],[2.55,'对齐三角，放入 CPU'],[3.6,'合上压板，压杆扣回'],[4.15,'点上硅脂'],[5.8,'装散热器 · 拧紧扣具'],[7.7,'打开卡扣 · 压入内存'],[9.8,'斜插固态硬盘 · 压平固定'],[11.85,'插入显卡 · 锁住挡板'],[13.5,'接入三路供电'],[15,'合上侧板']];
 return {home,tick,labels:['cpu','ram','gpu-board','psu'],views:{正面:front,侧面:[[0,0,12]],背面:[[-12.8,0,0]],底部:[[0,-11,.05]],显卡下方:under,热管:[[2.44,1.63,1.6],[-.46,1.1,-.056]],插座:cpuView,内存:[[2.5,1.8,3.7],[.51,1.26,-.33]],风道:[[-6.1,1.32,13.8],[-1,-.25,0]]},
 actions:[['装机',()=>{s.side=1;s.mode='back';return [[-3,1.8,12]]},busy],['开机',()=>{s.power=!s.power;return s.power?[[-5,2,14],[-1.25,0,0]]:home},()=>!canStart(s),()=>s.power?'关机':'开机'],['移开侧板',()=>{s.side=1-s.side},busy,()=>s.side?'移开侧板':'装回侧板'],['拆开',()=>{s.target=1-s.target;return s.target?wide:home},()=>s.power||!!s.mode||s.explode!==s.target||s.cover!==s.side,()=>s.target?'装回':'拆开']],
 status:()=>s.mode==='back'?'卸下部件，回到装机起点':s.mode?stages.find(x=>s.t<x[0])[1]:s.power?'橙色 · 供电　蓝色 · 数据　青色 · 前进、下压、后出　深蓝 · 电源底进后出':s.target?'拆开示意 · 装回后可开机':!s.side?'侧板已移开 · 装回后可开机':'装机完成 · 可开机或移开侧板'}
}
