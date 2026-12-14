// Local teaching model: dimensions, electrical states and time are illustrative.
import {FURNACE as F,furnaceDemoState,furnaceHeater,furnaceChain} from './box-furnace-kinematics.js';
import furnaceParts from '../data/box-furnace-parts.js';
import {layoutCallouts} from '../callout-layout.js';
export function createBoxFurnaceModel({THREE,OrbitControls,createSelectionController,viewport,calloutSvg=null,onSelection=()=>{},onStatus=()=>{},onMetrics=()=>{}}){
 if(!viewport)throw Error('Missing furnace viewport');
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;viewport.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,100),controls=new OrbitControls(camera,renderer.domElement);camera.position.set(8,6,12);controls.target.set(.55,1.8,.4);controls.enableDamping=true;controls.minDistance=3;controls.maxDistance=30;
 scene.add(new THREE.HemisphereLight(0xffffff,0x9ba99a,2));const light=new THREE.DirectionalLight(0xfff3df,2.1);light.position.set(5,10,8);scene.add(light);
 const mat={shell:new THREE.MeshStandardMaterial({color:0x6a8176,roughness:.8}),insulation:new THREE.MeshStandardMaterial({color:0xddd8ca,roughness:.95}),brick:new THREE.MeshStandardMaterial({color:0xcab28d,roughness:.9}),metal:new THREE.MeshStandardMaterial({color:0x87958c,metalness:.3,roughness:.6}),dark:new THREE.MeshStandardMaterial({color:0x424f49,roughness:.7}),gold:new THREE.MeshStandardMaterial({color:0xc19b58,roughness:.75}),copper:new THREE.MeshStandardMaterial({color:0xb87546,roughness:.7}),work:new THREE.MeshStandardMaterial({color:0x879c91,roughness:.7}),water:new THREE.MeshStandardMaterial({color:0x7ab4be,transparent:true,opacity:.72,roughness:.4}),orange:new THREE.MeshBasicMaterial({color:0xd96c00}),bubble:new THREE.MeshBasicMaterial({color:0xd5f6f4,transparent:true,opacity:.65})};
 const root=new THREE.Group();scene.add(root);const meshes=[],selectable=[],cutawayHide=[],backPanels=[];
 function part(id,geo,material,parent,pos=[0,0,0],instance=id){const mount=new THREE.Group(),m=new THREE.Mesh(geo,material);m.userData={part:id,instance,mount};m.position.set(...pos);parent.add(mount);mount.add(m);meshes.push(m);if(id!=='prop')selectable.push(m);return m}
 const box=(id,w,h,d,m,parent,pos=[0,0,0],instance=id)=>part(id,new THREE.BoxGeometry(w,h,d),m,parent,pos,instance);
 function cylY(id,r,h,m,parent,pos=[0,0,0],instance=id){return part(id,new THREE.CylinderGeometry(r,r,h,24),m,parent,pos,instance)}
 function cylZ(id,r,h,m,parent,pos=[0,0,0],instance=id){const o=cylY(id,r,h,m,parent,pos,instance);o.rotation.x=Math.PI/2;return o}
 function backPanel(id,width,height,depth,centerY,centerZ,material,instance){const sh=new THREE.Shape();sh.moveTo(-width/2,centerY-height/2);sh.lineTo(width/2,centerY-height/2);sh.lineTo(width/2,centerY+height/2);sh.lineTo(-width/2,centerY+height/2);sh.closePath();const hole=new THREE.Path();hole.absarc(.64,1.80,.045,0,2*Math.PI,true);sh.holes.push(hole);const panel=part(id,new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:32}),material,body,[0,0,centerZ-depth/2],instance);backPanels.push(panel);return panel}
 function tube(id,pts,r,m,parent,instance=id){return part(id,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),Math.max(16,pts.length*5),r,6,false),m,parent,[0,0,0],instance)}
 const body=new THREE.Group();root.add(body);
 // Open-front housing; panel edges make the thickness of all three layers visible.
 for(const sign of [-1,1]){const p=box('bf-shell',.18,2.20,1.8,mat.shell,body,[sign*1.46,1.35,0],`bf-shell:${sign}`);if(sign===1)cutawayHide.push(p)}
 for(const [name,pos,size] of [['top',[0,2.36,0],[2.75,.18,1.8]],['bottom',[0,.35,0],[2.75,.18,1.8]]]){const p=box('bf-shell',...size,mat.shell,body,pos,`bf-shell:${name}`);if(name==='top')cutawayHide.push(p)}
 backPanel('bf-shell',2.75,2.20,.16,1.35,-.82,mat.shell,'bf-shell:back');
 for(const sign of [-1,1]){const p=box('bf-insulation',.16,1.77,1.52,mat.insulation,body,[sign*1.29,1.35,-.03],`bf-insulation:${sign}`);if(sign===1)cutawayHide.push(p)}
 const insTop=box('bf-insulation',2.43,.15,1.52,mat.insulation,body,[0,2.16,-.03],'bf-insulation:top');cutawayHide.push(insTop);
 backPanel('bf-insulation',2.43,1.77,.13,1.35,-.75,mat.insulation,'bf-insulation:back');
 box('bf-insulation',2.43,.13,1.52,mat.insulation,body,[0,.49,-.03],'bf-insulation:bottom');
 // Refractory wall: backing plus ribs. Gaps between ribs are real grooves.
 const coilY=[.82,1.10,1.38,1.66],coils=[];
 for(const sign of [-1,1]){
  const backing=box('bf-refractory',.10,1.48,1.35,mat.brick,body,[sign*1.16,1.30,-.04],`bf-refractory:${sign}`);if(sign===1)cutawayHide.push(backing);
  for(const [i,y] of [.66,.96,1.24,1.52,1.80].entries()){const rib=box('bf-refractory',.14,.13,1.35,mat.brick,body,[sign*1.04,y,-.04],`bf-refractory:${sign}:rib-${i}`);if(sign===1)cutawayHide.push(rib)}
  for(const [j,y] of coilY.entries()){
   const points=[],turns=13;for(let i=0;i<=turns*12;i++){const a=i/(turns*12)*Math.PI*2*turns;points.push([sign*1.0+.035*Math.cos(a),y+.035*Math.sin(a),-.55+i/(turns*12)*1.03])}
   const material=new THREE.MeshStandardMaterial({color:0x695b52,emissive:0xd83100,emissiveIntensity:0,roughness:.8});const coil=tube('bf-heater',points,.008,material,body,`bf-heater:${sign}:${j}`);coils.push(coil);if(sign===1)cutawayHide.push(coil);
  }
 }
 box('bf-refractory',2.18,.12,1.35,mat.brick,body,[0,1.96,-.04],'bf-refractory:top');backPanel('bf-refractory',2.18,1.48,.12,1.30,-.65,mat.brick,'bf-refractory:back');
 box('bf-hearth',2.08,.12,1.24,mat.brick,body,[0,.50,-.02]);
 // The lift door is a single group moving in front of vertical guides.
 const door=new THREE.Group();root.add(door);
 for(const side of [-1,1]){
  const shellHalf=box('bf-door-shell',1.46,2.04,.12,mat.shell,door,[side*.73,1.34,1.10],`bf-door-shell:${side}`),
   insHalf=box('bf-door-lining',1.13,1.53,.07,mat.insulation,door,[side*.565,1.225,1.005],`bf-door-lining:ins-${side}`),
   brickHalf=box('bf-door-lining',1.02,1.40,.07,mat.brick,door,[side*.51,1.225,.935],`bf-door-lining:brick-${side}`);
  if(side===1)cutawayHide.push(shellHalf,insHalf,brickHalf);
 }
 box('bf-door-shell',.50,.06,.10,mat.dark,door,[0,.50,1.20]);
 box('bf-chain',.12,.06,.17,mat.metal,door,[-.16,2.36,1.205],'bf-chain:load');
 for(const [i,x] of [-1.65,1.65].entries())box('bf-rails',.10,3.88,.16,mat.metal,root,[x,2.29,1.07],`bf-rails:${i}`);
 box('bf-crossbeam',3.40,.12,.16,mat.metal,root,[0,4.29,1.07]);
 // Load-chain hoist: the internal gearing and brake are not expanded.
 box('bf-hoist',.65,.25,.35,mat.dark,root,[0,4.475,1.18]);const hoistRotor=new THREE.Group();hoistRotor.position.set(0,4.345,1.25);root.add(hoistRotor);const pulley=cylZ('bf-hoist',.16,.06,mat.gold,hoistRotor);box('bf-hoist',.025,.24,.02,mat.dark,hoistRotor,[0,0,.035]);
 const loadChain=cylY('bf-chain',.018,1,mat.metal,root,[0,0,0],'bf-chain:load'),freeChain=cylY('bf-chain',.018,1,mat.metal,root,[0,0,0],'bf-chain:free');
 const chainLinks=[];for(let side=0;side<2;side++)for(let i=0;i<14;i++){const ring=part('bf-chain',new THREE.TorusGeometry(.025,.006,6,12),mat.metal,root,[0,0,0],`bf-chain:${side?'free':'load'}`);ring.rotation.y=i%2?Math.PI/2:0;chainLinks.push({ring,side,index:i})}
 // The door-mounted tab physically leaves the frame-mounted safety switch.
 const interlock=box('bf-interlock',.15,.18,.15,mat.dark,root,[1.58,.49,1.18]);const interlockLamp=part('bf-interlock',new THREE.SphereGeometry(.035,12,8),mat.orange,root,[1.58,.49,1.275]);box('bf-door-shell',.10,.08,.10,mat.gold,door,[1.49,.49,1.14]);
 // Controller and contactor are individually visible in an open front cabinet.
 const cabinet=new THREE.Group();root.add(cabinet);
 for(const x of [1.70,2.46])box('bf-cabinet',.06,1.55,.70,mat.shell,cabinet,[x,1.18,.08]);
 for(const y of [.435,1.925])box('bf-cabinet',.70,.06,.70,mat.shell,cabinet,[2.08,y,.08]);
 box('bf-cabinet',.70,1.43,.06,mat.shell,cabinet,[2.08,1.18,.38]);
 const controller=box('bf-controller',.62,.39,.12,mat.dark,root,[2.08,1.64,.48]);const contactor=box('bf-contactor',.40,.40,.18,mat.dark,root,[2.08,.98,.50]);
 const contactorLamp=part('bf-contactor',new THREE.SphereGeometry(.04,12,8),mat.orange,root,[2.08,1.02,.61]);
 const thermocouple=cylZ('bf-thermocouple',.028,.86,mat.metal,body,[.64,1.80,-.55]);
 // Cables trace signal and power relationships only; not an electrical diagram.
 tube('bf-wiring',[[.64,1.80,-.82],[1.50,1.80,-1.05],[2.08,1.72,-.48],[2.08,1.64,.43]],.018,mat.copper,root,'bf-wiring:sensor');
 tube('bf-wiring',[[2.08,1.44,.50],[2.08,1.28,.53],[2.08,1.18,.55]],.018,mat.copper,root,'bf-wiring:control');
 tube('bf-wiring',[[1.58,.49,1.18],[1.75,.49,1.37],[2.0,.73,.66]],.018,mat.copper,root,'bf-wiring:safety');
 tube('bf-wiring',[[2.08,.78,.49],[1.90,.68,-.60],[1.12,.82,-.55]],.018,mat.copper,root,'bf-wiring:heater');
 // Canvas text is generated locally and does not require a font download.
 const screenCanvas=document.createElement('canvas');screenCanvas.width=512;screenCanvas.height=192;const context=screenCanvas.getContext('2d'),texture=new THREE.CanvasTexture(screenCanvas),screen=new THREE.Mesh(new THREE.PlaneGeometry(.52,.20),new THREE.MeshBasicMaterial({map:texture}));screen.position.set(2.08,1.67,.548);root.add(screen);let previousText='';
 function display(temp,heater){const key=`${Math.round(temp)}|${heater}`;if(key===previousText)return;previousText=key;context.fillStyle='#18251f';context.fillRect(0,0,512,192);context.fillStyle=heater?'#ff9b43':'#c7dfce';context.font='bold 92px monospace';context.fillText(`${Math.round(temp)} °C`,24,100);context.fillStyle='#a9bdb0';context.font='34px monospace';context.fillText('DEMO / '+(heater?'HEAT':'OFF'),25,155);texture.needsUpdate=true}
 // Props: workpiece, illustrative tongs and quench tank. These are not parts.
 const work=new THREE.Group();root.add(work);const heatedWork=mat.work.clone(),workHotColor=new THREE.Color(0xca7247);heatedWork.emissive=new THREE.Color(0xd83b00);heatedWork.emissiveIntensity=0;const workMesh=box('prop',.32,.24,.36,heatedWork,work);workMesh.name='furnace-workpiece-prop';
 const tongs=new THREE.Group();work.add(tongs);for(const sign of [-1,1]){const arm=box('prop',.035,.035,.92,mat.dark,tongs,[sign*.14,.05,.48]);arm.rotation.y=sign*.12;arm.name='furnace-tong-prop'}const tongHandle=box('prop',.30,.035,.035,mat.dark,tongs,[0,.05,.92]);tongHandle.name='furnace-tong-prop';
 const tank=new THREE.Group();tank.position.set(F.tankX,0,F.tankZ);root.add(tank);const tankBottom=cylY('prop',.54,.10,mat.dark,tank,[0,.10,0]);tankBottom.name='quench-tank-bottom-prop';const tankWall=part('prop',new THREE.CylinderGeometry(.54,.54,.70,32,1,true),new THREE.MeshStandardMaterial({color:0x667c71,side:THREE.DoubleSide}),tank,[0,.50,0]);tankWall.name='quench-tank-wall-prop';const water=cylY('prop',.49,F.waterThickness,mat.water,tank,[0,F.waterCenter,0]);const waterBounds=new THREE.Box3();const waterSurfaceY=()=>waterBounds.setFromObject(water).max.y;
 const bubbles=[];for(let i=0;i<8;i++){const sphere=part('prop',new THREE.SphereGeometry(.055+(i%3)*.012,10,8),mat.bubble,tank,[0,0,0]);bubbles.push(sphere)}
 const floor=new THREE.GridHelper(20,20,0xb5c7bb,0xe3eae2);floor.position.y=.02;scene.add(floor);
 const names=new Map(furnaceParts.map(p=>[p.id,p.name]));for(const p of furnaceParts)if(!selectable.some(m=>m.userData.part===p.id))throw Error(`Missing furnace visual: ${p.id}`);for(const m of selectable)if(!names.has(m.userData.part))throw Error(`Unknown furnace visual: ${m.userData.part}`);
 const selection=createSelectionController({meshes:selectable,camera,controls,idOf:m=>m.userData.instance});let chosen=null,hover=null,showAll=false,cut=false;
 function visible(m){for(let x=m;x;x=x.parent)if(!x.visible)return false;return true}
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;
 function hit(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(selectable,false).find(h=>visible(h.object))?.object||null}
 function pick(m){chosen=m?.userData.instance||null;selection.select(chosen);onSelection(m?{partId:m.userData.part,instanceId:chosen}:null)}
 renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});renderer.domElement.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5)pick(hit(e));down=null});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons){hover=hit(e)?.userData.instance||null;selection.hover(hover)}});renderer.domElement.addEventListener('pointerleave',()=>{hover=null;selection.hover(null)});
 const keyHandler=e=>{if(e.key==='Escape')pick(null)};document.addEventListener('keydown',keyHandler);
 const nodes=new Map(),NS='http://www.w3.org/2000/svg',primary=new Set(['bf-cabinet','bf-insulation:1','bf-refractory:1','bf-heater:1:0','bf-door-shell','bf-rails:1','bf-crossbeam','bf-hoist','bf-chain:load','bf-interlock','bf-thermocouple','bf-controller','bf-contactor']);
 if(calloutSvg)for(const m of selectable){const id=m.userData.instance;if(nodes.has(id)){nodes.get(id).meshes.push(m);continue}const g=document.createElementNS(NS,'g'),path=document.createElementNS(NS,'path'),dot=document.createElementNS(NS,'circle'),text=document.createElementNS(NS,'text');g.dataset.instanceId=id;text.textContent=names.get(m.userData.part);g.append(path,dot,text);calloutSvg.append(g);nodes.set(id,{g,path,dot,text,meshes:[m]})}
 let lastLabels=-Infinity;function drawLabels(now){if(!calloutSvg||now-lastLabels<90)return;lastLabels=now;const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;calloutSvg.setAttribute('viewBox',`0 0 ${w} ${h}`);for(const n of nodes.values())n.g.style.display='none';const wanted=showAll?[...new Set([...nodes.keys()].filter(id=>primary.has(id)).concat(hover||chosen?[hover||chosen]:[]))]:(hover||chosen?[hover||chosen]:[]),points={},ids=[];for(const id of wanted){const n=nodes.get(id),m=n?.meshes.find(visible);if(!m)continue;const b=new THREE.Box3().setFromObject(m),v=b.getCenter(new THREE.Vector3()).project(camera);if(v.x<=-1||v.x>=1||v.y<=-1||v.y>=1||v.z<=-1||v.z>=1)continue;points[id]={x:(v.x+1)*w/2,y:(1-v.y)*h/2};ids.push(id)}for(const a of layoutCallouts(points,w,h,ids,{safeMargins:true})){const n=nodes.get(a.id);n.g.style.display='';n.path.setAttribute('d',a.path);n.dot.setAttribute('cx',a.x);n.dot.setAttribute('cy',a.y);n.dot.setAttribute('r','2.5');n.text.setAttribute('x',a.textX);n.text.setAttribute('y',a.labelY);n.text.setAttribute('text-anchor',a.textAnchor);n.text.removeAttribute('textLength');n.text.removeAttribute('lengthAdjust');if(n.text.textContent.length*13>a.textSpace){n.text.setAttribute('textLength',a.textSpace);n.text.setAttribute('lengthAdjust','spacingAndGlyphs')}}}
 const separation={'bf-shell':[0,0,-.75],'bf-insulation':[-.55,0,0],'bf-refractory':[.55,0,0],'bf-hearth':[0,-.35,.6],'bf-heater':[.85,0,0],'bf-door-shell':[0,0,1],'bf-door-lining':[0,0,.65],'bf-rails':[0,0,.45],'bf-crossbeam':[0,.42,0],'bf-hoist':[0,.55,0],'bf-chain':[0,.30,.5],'bf-interlock':[.35,0,.5],'bf-thermocouple':[.6,.25,-.15],'bf-cabinet':[.5,0,0],'bf-controller':[.8,.2,0],'bf-contactor':[.8,-.1,0],'bf-wiring':[.3,.2,.4]};for(const p of furnaceParts)if(!separation[p.id])throw Error(`Missing furnace exploded offset: ${p.id}`);
 let exploded=0,explodeTarget=0,running=false,elapsed=0,manualDoor=0,manualRequest=false,temp=F.ambient,phase='idle',prev=performance.now(),disposed=false,last={door:0,heater:false,temperature:F.ambient,phase:'idle'};
 function applyVisual(s){const c=furnaceChain(s.door);door.position.y=c.doorOffset;hoistRotor.rotation.z=c.wheelAngle;const loadLength=c.hoistY-c.loadEnd,freeLength=c.hoistY-c.freeEnd;loadChain.scale.y=loadLength;loadChain.position.set(-.16,(c.hoistY+c.loadEnd)/2,1.25);freeChain.scale.y=freeLength;freeChain.position.set(.16,(c.hoistY+c.freeEnd)/2,1.25);for(const e of chainLinks){const lo=e.side?c.freeEnd:c.loadEnd;e.ring.position.set(e.side?.16:-.16,lo+(c.hoistY-lo)*(e.index+.5)/14,1.25)}
  for(const coil of coils){coil.material.color.setHex(s.heater?0xe86b20:0x695b52);coil.material.emissiveIntensity=s.heater?.75:0}interlockLamp.material=s.door>1e-6?mat.orange:mat.gold;contactorLamp.material=s.heater?mat.orange:mat.dark;display(s.temperature,s.heater);if(s.work)work.position.set(s.work.x,s.work.y,s.work.z);const hot=Math.max(0,Math.min(1,((s.workTemperature??F.ambient)-F.ambient)/(F.setpoint-F.ambient)));heatedWork.color.copy(mat.work.color).lerp(workHotColor,hot);heatedWork.emissiveIntensity=.55*hot;tongs.visible=['open-loading','load','withdraw','transfer','quench','close-after-quench','done'].includes(s.phase);const transfer=Math.max(0,Math.min(1,((s.time||0)-F.transferStart)/(F.quenchStart-F.transferStart)));tongs.rotation.x=-Math.PI/2*transfer;for(let i=0;i<bubbles.length;i++){const b=bubbles[i];const intensity=s.bubbleIntensity||0;b.visible=Boolean(s.bubbles)&&i<Math.ceil(intensity*bubbles.length)&&exploded<.05;const a=i*2.399,cycle=((s.time||0)*.45+i*.17)%1;b.position.set(.25*Math.cos(a),(s.waterLevel??F.waterCenter)+cycle*.32,.25*Math.sin(a));b.scale.setScalar((.8+cycle*.4)*(.65+.35*intensity));b.material.opacity=.85*Math.min(1,intensity*1.6)}last=s}
 applyVisual({door:0,heater:false,temperature:F.ambient,phase:'idle',work:{x:0,y:F.workHeight,z:F.workOutsideZ},bubbles:false});
 function setDoor(value){if(running)throw Error('请先停止演示');manualDoor=Math.max(0,Math.min(1,Number(value)));if(manualDoor>1e-6)manualRequest=false;applyVisual({...last,door:manualDoor,heater:furnaceHeater(manualRequest,manualDoor),phase:'idle'})}
 function setHeat(value){if(running)throw Error('请先停止演示');if(Boolean(value)&&manualDoor>1e-6)throw Error('炉门未关，安全开关禁止加热');manualRequest=Boolean(value);applyVisual({...last,door:manualDoor,heater:furnaceHeater(manualRequest,manualDoor),phase:'idle'})}
 function begin(){if(explodeTarget||exploded>.001)throw Error('请先装回零件');running=true;elapsed=0;manualRequest=false;onStatus('温度与时间为示意；开门时加热指令自动切断。')}
 function stop(){running=false;manualRequest=false;manualDoor=last.door;applyVisual({...last,heater:false,phase:'idle'});onStatus('演示已停止；模型未通电。')}
 function setCut(v){cut=Boolean(v);for(const m of cutawayHide)m.visible=!cut}
 function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}const observer=new ResizeObserver(resize);observer.observe(viewport);resize();
 function frame(now){if(disposed)return;requestAnimationFrame(frame);const dt=Math.max(0,Math.min(.06,(now-prev)/1000));prev=now;if(running){elapsed+=dt;const s=furnaceDemoState(elapsed,{waterLevel:waterSurfaceY()});phase=s.phase;temp=s.temperature;applyVisual(s);if(s.phase==='done'){running=false;manualDoor=s.door;onStatus('淬火过程示意结束；实际淬火后通常还需回火。')}}exploded+=Math.sign(explodeTarget-exploded)*Math.min(Math.abs(explodeTarget-exploded),dt/.7);for(const m of selectable){const v=separation[m.userData.part];m.userData.mount.position.set(v[0]*exploded,v[1]*exploded,v[2]*exploded)}for(const m of meshes)if(m.userData.part==='prop'&&!bubbles.includes(m))m.visible=exploded<.05;screen.visible=exploded<.05;selection.update(now);controls.update();renderer.render(scene,camera);drawLabels(now);onMetrics({...last,running,exploded})}
 requestAnimationFrame(frame);
 return {
  begin,stop,setDoor,setHeat,setCut,setLabels:v=>{showAll=Boolean(v)},setExploded:v=>{explodeTarget=Number(Boolean(v));if(v)stop()},exploded:()=>exploded,
  selectPart:id=>{if(id===null){pick(null);return}const m=selectable.find(x=>x.userData.part===id&&visible(x));if(!m)throw Error(`Unknown furnace part: ${id}`);pick(m)},hoverPart:id=>{const m=id?selectable.find(x=>x.userData.part===id&&visible(x)):null;hover=m?.userData.instance||null;selection.hover(hover)},
  inspectTankView:()=>{controls.minDistance=1;camera.position.set(5.0,3.2,5.5);controls.target.set(F.tankX,.9,F.tankZ);controls.update()},resetView:()=>{pick(null);selection.returnTo(new THREE.Vector3(8,6,12),new THREE.Vector3(.55,1.8,.4))},front:()=>{camera.position.set(0,3.0,12);controls.target.set(.5,1.9,.2)},cutView:()=>{camera.position.set(7,5.3,10);controls.target.set(.55,1.8,.4)},heaterView:()=>{camera.position.set(10,5.0,4.5);controls.target.set(.25,1.9,.1)},switchView:()=>{camera.position.set(4,2.0,5);controls.target.set(1.4,.7,1.0)},
  inspectDemo:t=>{running=false;elapsed=t;applyVisual(furnaceDemoState(t,{waterLevel:waterSurfaceY()}));root.updateMatrixWorld(true)},inspectDoor:v=>{running=false;setDoor(v);root.updateMatrixWorld(true)},
  inspectWaterLevel:()=>waterSurfaceY(),
  inspectHeaters:()=>coils.map(c=>({color:c.material.color.getHex(),glowing:c.material.emissiveIntensity>0})),
  inspectSensorBores:()=>{root.updateMatrixWorld(true);return backPanels.map(m=>{const previous=m.material,temp=previous.clone();temp.side=THREE.DoubleSide;m.material=temp;const z=m.getWorldPosition(new THREE.Vector3()).z,r=new THREE.Raycaster();function count(x){r.set(new THREE.Vector3(x,1.8,z-.05),new THREE.Vector3(0,0,1));r.far=.35;return r.intersectObject(m,false).length}const result={instance:m.userData.instance,hole:count(.64),solid:count(.74)};m.material=previous;temp.dispose();return result})},
  bounds:()=>{root.updateMatrixWorld(true);return meshes.map(m=>{const b=new THREE.Box3().setFromObject(m,false);return {id:m.userData.part,instance:m.userData.instance,name:m.name,min:b.min.toArray(),max:b.max.toArray(),visible:visible(m)}})},
  state:()=>({...last,running,cut,doorPosition:door.position.y,hoistAngle:hoistRotor.rotation.z,loadChain:{position:loadChain.position.y,length:loadChain.scale.y},freeChain:{position:freeChain.position.y,length:freeChain.scale.y}}),visuals:()=>selectable.map(m=>({id:m.userData.part,instance:m.userData.instance})),
  dispose:()=>{disposed=true;observer.disconnect();controls.dispose();document.removeEventListener('keydown',keyHandler);texture.dispose();renderer.dispose();renderer.domElement.remove();calloutSvg?.replaceChildren()}
 };
}
