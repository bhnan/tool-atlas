// Educational model. This scene is shared by browser and
// deterministic geometry tests; it is not a model of any particular machine.
import {GRINDER as G,grinderRod,crossFeedAngle,verticalFeedAngle,grindingState,grindingTracks,grinderPawlState,grinderReturnState} from './surface-grinder-kinematics.js';
import {gearOutline} from './gear-geometry.js';
import grinderParts from '../data/surface-grinder-parts.js';
import {layoutCallouts} from '../callout-layout.js';
export function createSurfaceGrinderModel({THREE,OrbitControls,createSelectionController,viewport,calloutSvg=null,onSelection=()=>{},onStatus=()=>{},onMetrics=()=>{}}){
 if(!viewport)throw Error('Missing surface grinder viewport');
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;viewport.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,100),controls=new OrbitControls(camera,renderer.domElement);camera.position.set(7,4.5,9);controls.target.set(0,1.2,0);controls.enableDamping=true;controls.minDistance=3;controls.maxDistance=22;
 scene.add(new THREE.HemisphereLight(0xffffff,0x91a099,2));const light=new THREE.DirectionalLight(0xfff4df,2.4);light.position.set(5,9,7);scene.add(light);
 const mat={frame:new THREE.MeshStandardMaterial({color:0x4d806b,roughness:.8}),slide:new THREE.MeshStandardMaterial({color:0x95afa0,roughness:.8}),steel:new THREE.MeshStandardMaterial({color:0x84918b,roughness:.55,metalness:.2}),dark:new THREE.MeshStandardMaterial({color:0x46514b,roughness:.7}),gold:new THREE.MeshStandardMaterial({color:0xd0a55c,roughness:.7}),copper:new THREE.MeshStandardMaterial({color:0xb87546,roughness:.7}),work:new THREE.MeshStandardMaterial({color:0xa1a7a1,roughness:.8}),wheel:new THREE.MeshStandardMaterial({color:0xc8b599,roughness:.95}),accent:new THREE.MeshBasicMaterial({color:0xd96c00}),bright:new THREE.LineBasicMaterial({color:0xeff8e4})};
 const root=new THREE.Group();scene.add(root);const meshes=[],selectable=[];
 function part(id,g,m,parent,pos=[0,0,0],instance=id){const mount=new THREE.Group(),o=new THREE.Mesh(g,m);o.userData={part:id,instance,mount};o.position.set(...pos);parent.add(mount);mount.add(o);meshes.push(o);if(id!=='prop')selectable.push(o);return o}
 const box=(id,w,h,d,m,parent,pos=[0,0,0],instance=id)=>part(id,new THREE.BoxGeometry(w,h,d),m,parent,pos,instance);
 function cylX(id,r,len,m,parent,pos=[0,0,0],instance=id){const o=part(id,new THREE.CylinderGeometry(r,r,len,32),m,parent,pos,instance);o.rotation.z=-Math.PI/2;return o}
 function cylZ(id,r,len,m,parent,pos=[0,0,0],instance=id){const o=part(id,new THREE.CylinderGeometry(r,r,len,32),m,parent,pos,instance);o.rotation.x=Math.PI/2;return o}
 function torusZ(id,r,t,m,parent,pos=[0,0,0],instance=id){return part(id,new THREE.TorusGeometry(r,t,10,32),m,parent,pos,instance)}
 const frame=new THREE.Group();root.add(frame);
 // Two solid sides and a recessed channel avoid hiding/intersecting the cross screw.
 for(const sign of [-1,1])box('sg-bed',2.2,.60,3.4,mat.frame,frame,[sign*1.3,.15,0]);box('sg-bed',.40,.30,3.4,mat.frame,frame,[0,0,0]);
 box('sg-column',.90,2.70,.50,mat.frame,frame,[0,1.80,-1.40]);
 for(const [i,x] of [-.80,.80].entries())box('sg-ways',.12,.10,2.2,mat.steel,frame,[x,.50,0],`sg-ways:bed-${i}`);
 for(const [i,x] of [-.30,.30].entries())box('sg-ways',.08,2.15,.08,mat.dark,frame,[x,1.90,-1.105],`sg-ways:vertical-${i}`);
 const saddle=new THREE.Group();saddle.position.set(0,.67,G.crossMin);root.add(saddle);
 // Front channel makes the real cylinder, rod and table bracket visible.
 box('sg-saddle',2.5,.24,1.20,mat.slide,saddle,[0,0,-.20]);box('sg-saddle',2.5,.24,.06,mat.slide,saddle,[0,0,.77]);for(const x of [-1.10,1.10])box('sg-saddle',.20,.04,.40,mat.slide,saddle,[x,-.10,.57]);
 for(const [i,z] of [-.30,.30].entries())box('sg-ways',2.4,.09,.10,mat.steel,saddle,[0,.165,z],`sg-ways:table-${i}`);
 const table=new THREE.Group();table.position.y=.29;saddle.add(table);box('sg-table',3.4,.16,1.0,mat.steel,table);
 const chuck=box('sg-chuck',2.5,.10,.75,mat.dark,table,[0,.13,0]);for(let x=-1.05;x<=1.051;x+=.30)box('sg-chuck',.035,.006,.70,mat.steel,table,[x,.183,0]);
 const work=box('prop',2.10,.12,.65,mat.work,table,[0,.24,0]);work.name='workpiece-prop';
 const tracks=[],trackMaterial=new THREE.MeshBasicMaterial({color:0xf4fff0,transparent:true,opacity:1,depthWrite:false});for(let i=0;i<9;i++){const line=new THREE.Mesh(new THREE.BoxGeometry(1,.004,.007),trackMaterial);line.position.set(0,.303,0);line.visible=false;table.add(line);tracks.push(line)}
 // Double-acting cylinder is rigidly attached to the cross-travelling saddle.
 for(const sx of [-.65,.65])box('sg-saddle',.10,.10,.20,mat.slide,saddle,[sx,0,.86]);cylX('sg-cylinder',.10,1.60,mat.dark,saddle,[0,0,1.00]);const piston=cylX('sg-piston-rod',.035,1,mat.steel,saddle,[0,0,1.00]);
 const tableBracket=box('sg-piston-rod',.08,.21,.08,mat.steel,table,[1.50,-.185,1.00]);box('sg-piston-rod',.08,.04,.56,mat.steel,table,[1.50,-.065,.75]);
 const dogs=[];for(const [i,side] of [-1,1].entries()){const x=side*(G.tableHalfStroke+G.dogHalfWidth+G.leverHalfWidth);dogs.push(box('sg-dogs',G.dogHalfWidth*2,.16,.18,mat.gold,table,[x,-.01,1.25],`sg-dogs:${i}`))}
 box('sg-valve',.28,.18,.16,mat.dark,saddle,[0,-.10,1.32]);const valveSpool=box('sg-valve',.10,.08,.08,mat.gold,saddle,[0,-.10,1.43]);const lever=new THREE.Group();lever.position.set(0,.35,1.25);saddle.add(lever);box('sg-reverser',G.leverHalfWidth*2,.28,.08,mat.gold,lever,[0,-.14,0]);const valveLink=box('sg-reverser',.025,1,.025,mat.gold,saddle,[0,0,0]);
 // Cross-feed screw: solid cylindrical core plus a single helical ridge.
 const crossRotor=new THREE.Group();crossRotor.position.set(0,.50,0);root.add(crossRotor);cylZ('sg-feed-screw',.045,2.4,mat.steel,crossRotor,[0,0,0],'sg-feed-screw:cross');
 function helix(axis,r,length,pitch,center=0){const turns=length/pitch,n=Math.ceil(turns*14),points=[];for(let i=0;i<=n;i++){const t=i/n,a=t*turns*2*Math.PI,v=-length/2+t*length+center;points.push(axis==='z'?new THREE.Vector3(r*Math.cos(a),r*Math.sin(a),v):new THREE.Vector3(r*Math.cos(a),v,r*Math.sin(a)))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,.005,5)}
 part('sg-feed-screw',helix('z',.047,2.4,G.crossPitchMm*G.scenePerMm),mat.dark,crossRotor,[0,0,0],'sg-feed-screw:cross');box('sg-feed-screw',.009,.009,2.4,mat.gold,crossRotor,[.048,0,0],'sg-feed-screw:cross');
 function annulus(outer,inner,length){const shape=new THREE.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);const hole=new THREE.Path();hole.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(hole);const g=new THREE.ExtrudeGeometry(shape,{depth:length,bevelEnabled:false,curveSegments:32});g.translate(0,0,-length/2);return g}
 part('sg-feed-nut',annulus(.09,.060,.20),mat.gold,saddle,[0,-.17,0],'sg-feed-nut:cross');
 for(const z of [-1.18,1.18])box('sg-bed',.18,.30,.16,mat.frame,frame,[0,.30,z]);
 const crossWheel=new THREE.Group();crossWheel.position.z=1.35;crossRotor.add(crossWheel);torusZ('sg-handwheel',.18,.025,mat.dark,crossWheel,[0,0,0],'sg-handwheel:cross');box('sg-handwheel',.035,.32,.035,mat.steel,crossWheel,[0,0,0],'sg-handwheel:cross');
 const rshape=new THREE.Shape(),rp=gearOutline(G.ratchetTeeth,.022);rp.forEach(([x,y],i)=>i?rshape.lineTo(x,y):rshape.moveTo(x,y));rshape.closePath();const rg=new THREE.ExtrudeGeometry(rshape,{depth:.035,bevelEnabled:false});rg.translate(0,0,-.0175);part('sg-ratchet',rg,mat.gold,crossRotor,[0,0,1.55]);cylZ('sg-feed-screw',.045,.45,mat.steel,crossRotor,[0,0,1.43],'sg-feed-screw:cross');
 const pawl=new THREE.Group();pawl.position.set(0,.50,1.58);root.add(pawl);
 // Carrier and pawl touch a flank of the selected ratchet tooth while the
 // feed advances. The simplified hydraulic actuator itself is not expanded.
 const contact=rp[4],pawlRadius=Math.hypot(...contact),pawlBase=Math.atan2(contact[1],contact[0]);
 pawl.rotation.z=pawlBase;
 cylZ('sg-pawl',.025,.025,mat.steel,pawl);
 const pawlBar=box('sg-pawl',1,.022,.025,mat.steel,pawl,[pawlRadius/2,0,0]);pawlBar.scale.x=pawlRadius;
 const pawlTip=part('sg-pawl',new THREE.SphereGeometry(.014,12,8),mat.gold,pawl,[pawlRadius+.014,0,0]);
 function updatePawl(t){const p=grinderPawlState(t),r=pawlRadius+.014+p.lift;pawl.rotation.z=pawlBase+p.carrierAngle;pawlTip.position.x=r;pawlBar.position.x=r/2;pawlBar.scale.x=r}
 updatePawl(0);
 // Vertical screw and its nut, with an upper handwheel on the same axis.
 const verticalRotor=new THREE.Group();verticalRotor.position.set(0,2,-1.0);root.add(verticalRotor);part('sg-feed-screw',new THREE.CylinderGeometry(.045,.045,2.2,32),mat.steel,verticalRotor,[0,0,0],'sg-feed-screw:vertical');part('sg-feed-screw',helix('y',.047,2.2,G.verticalPitchMm*G.scenePerMm),mat.dark,verticalRotor,[0,0,0],'sg-feed-screw:vertical');
 const vWheel=new THREE.Group();vWheel.position.y=1.25;verticalRotor.add(vWheel);const wheelRing=torusZ('sg-handwheel',.18,.025,mat.dark,vWheel,[0,0,0],'sg-handwheel:vertical');wheelRing.rotation.x=Math.PI/2;box('sg-handwheel',.32,.035,.035,mat.steel,vWheel,[0,0,0],'sg-handwheel:vertical');
 const head=new THREE.Group();head.position.set(0,1.64,0);root.add(head);const vn=part('sg-feed-nut',annulus(.09,.060,.18),mat.gold,head,[0,0,-1.0],'sg-feed-nut:vertical');vn.rotation.x=Math.PI/2;
 // A visibly hollow wheelhead contains the coaxial spindle motor.
 for(const x of [-.48,.48])box('sg-wheel-head',.08,.48,.60,mat.slide,head,[x,0,-.68]);box('sg-wheel-head',.96,.06,.60,mat.slide,head,[0,.21,-.68]);box('sg-wheel-head',.96,.42,.06,mat.slide,head,[0,0,-.98]);
 cylZ('sg-spindle-motor',.19,.50,mat.dark,head,[0,0,-.72]);
 const spindle=new THREE.Group();head.add(spindle);cylZ('sg-spindle',.055,.56,mat.steel,spindle,[0,0,-.25]);for(const [i,z] of [-.43,-.20].entries())torusZ('sg-bearings',.075,.015,mat.steel,head,[0,0,z],`sg-bearings:${i}`);
 const wheel=cylZ('prop',G.wheelRadius,G.wheelHalfWidth*2,mat.wheel,spindle);wheel.name='grinding-wheel-prop';for(const [i,z] of [-.105,.105].entries())cylZ('sg-flanges',.14,.025,mat.steel,spindle,[0,0,z],`sg-flanges:${i}`);box('prop',.035,.10,.012,mat.accent,spindle,[0,-.27,.095]);
 // Guard covers 270 degrees, with a clearance around the wheel and flange.
 function sector(outer,inner,depth){const shape=new THREE.Shape(),start=-Math.PI/4,end=5*Math.PI/4;for(let i=0;i<=72;i++){const a=start+(end-start)*i/72,x=outer*Math.cos(a),y=outer*Math.sin(a);i?shape.lineTo(x,y):shape.moveTo(x,y)}for(let i=72;i>=0;i--){const a=start+(end-start)*i/72;shape.lineTo(inner*Math.cos(a),inner*Math.sin(a))}shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});geo.translate(0,0,-depth/2);return geo}
 part('sg-guard',sector(.46,.39,.28),mat.frame,head);part('sg-guard',sector(.46,.15,.03),mat.frame,head,[0,0,.145]);
 // Power unit and operator cabinet are stationary; hoses must bend with saddle Z.
 box('sg-hydraulic-unit',.85,.60,.65,mat.dark,frame,[-2.90,.15,.70]);box('sg-cabinet',.55,1.35,.65,mat.frame,root,[2.95,.525,.05]);box('sg-chuck-control',.34,.32,.10,mat.dark,root,[2.95,1.0,.425]);
 const switchLever=new THREE.Group();switchLever.position.set(2.95,1.0,.49);root.add(switchLever);box('sg-chuck-control',.035,.22,.035,mat.gold,switchLever,[0,.09,0]);const lamp=part('sg-chuck-control',new THREE.SphereGeometry(.035,12,8),mat.accent,root,[3.06,1.07,.50]);
 const hoses=[];for(let i=0;i<3;i++){
  const m=part('sg-hose',new THREE.SphereGeometry(.001),i?mat.gold:mat.dark,root,[0,0,0],`sg-hose:${i}`);
  hoses.push(m);
 }
 let hosePosition=null,hoseEndpoints=[];
 function updateHoses(z){
  if(z===hosePosition)return;hosePosition=z;
  // The visible hoses connect the power unit to the valve, then both valve
  // ports to the cylinder. Their bends move with the saddle, not the fixed base.
  const curves=[
   new THREE.CubicBezierCurve3(new THREE.Vector3(-2.475,.50,.70),new THREE.Vector3(-2.20,.84,1.55),new THREE.Vector3(-.48,.88,1.56+z),new THREE.Vector3(0,.57,1.40+z)),
   new THREE.CubicBezierCurve3(new THREE.Vector3(-.14,.57,1.32+z),new THREE.Vector3(-.34,.75,1.48+z),new THREE.Vector3(-.67,.83,1.30+z),new THREE.Vector3(-.80,.67,1.00+z)),
   new THREE.CubicBezierCurve3(new THREE.Vector3(.14,.57,1.32+z),new THREE.Vector3(.34,.75,1.48+z),new THREE.Vector3(.67,.83,1.30+z),new THREE.Vector3(.80,.67,1.00+z))
  ];
  hoseEndpoints=curves.map(c=>[c.getPoint(0).toArray(),c.getPoint(1).toArray()]);
  for(let i=0;i<3;i++){
   const old=hoses[i].geometry;
   hoses[i].geometry=new THREE.TubeGeometry(curves[i],32,.025,8,false);for(const child of hoses[i].children)if(child.isMesh)child.geometry=hoses[i].geometry;old.dispose();
  }
 }
 updateHoses(G.crossMin);
 const floor=new THREE.GridHelper(20,20,0xb5c7bb,0xe3eae2);floor.position.y=-.16;scene.add(floor);
 const selection=createSelectionController({meshes:selectable,camera,controls,idOf:m=>m.userData.instance});let selected=null,hover=null,showAll=false;
 function sceneVisible(o){for(let n=o;n;n=n.parent)if(!n.visible)return false;return true}
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;
 function hit(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(selectable,false).find(h=>sceneVisible(h.object))?.object||null}
 function pick(o){selected=o?.userData.instance||null;selection.select(selected);onSelection(o?{partId:o.userData.part,instanceId:selected}:null)}
 renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});renderer.domElement.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5)pick(hit(e));down=null});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons){hover=hit(e)?.userData.instance||null;selection.hover(hover)}});renderer.domElement.addEventListener('pointerleave',()=>{hover=null;selection.hover(null)});
 const partNames=new Map(grinderParts.map(p=>[p.id,p.name]));
 for(const p of grinderParts)if(!selectable.some(m=>m.userData.part===p.id))throw Error(`Missing grinder visual: ${p.id}`);
 for(const m of selectable)if(!partNames.has(m.userData.part))throw Error(`Unknown grinder visual: ${m.userData.part}`);
 const primaryLabels=new Set(['sg-bed','sg-column','sg-saddle','sg-table','sg-cylinder','sg-dogs:0','sg-reverser','sg-feed-screw:cross','sg-wheel-head','sg-guard','sg-chuck','sg-cabinet']);
 const nodes=new Map(),NS='http://www.w3.org/2000/svg';
 if(calloutSvg)for(const mesh of selectable){
  const id=mesh.userData.instance;if(nodes.has(id)){nodes.get(id).meshes.push(mesh);continue}
  const g=document.createElementNS(NS,'g'),line=document.createElementNS(NS,'path'),dot=document.createElementNS(NS,'circle'),text=document.createElementNS(NS,'text');
  text.textContent=partNames.get(mesh.userData.part);g.dataset.instanceId=id;g.append(line,dot,text);calloutSvg.append(g);nodes.set(id,{g,line,dot,text,meshes:[mesh]});
 }
 let lastLabels=-Infinity;
 function drawLabels(now){
  if(!calloutSvg||now-lastLabels<90)return;lastLabels=now;
  const width=viewport.clientWidth,height=viewport.clientHeight;if(!width||!height)return;
  calloutSvg.setAttribute('viewBox',`0 0 ${width} ${height}`);for(const n of nodes.values())n.g.style.display='none';
  const ids=[],points={},wanted=showAll?[...new Set([...nodes.keys()].filter(id=>primaryLabels.has(id)).concat(hover||selected?[hover||selected]:[]))]:(hover||selected?[hover||selected]:[]);
  for(const id of wanted){const n=nodes.get(id);if(!n)continue;const mesh=n.meshes.find(sceneVisible);if(!mesh)continue;
   mesh.updateWorldMatrix(true,false);if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
   const box=mesh.geometry.boundingBox,center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());let v=null;
   for(const [x,y,z] of [[0,0,0],[.45,0,0],[-.45,0,0],[0,.45,0],[0,-.45,0],[0,0,.45],[0,0,-.45],[.4,.4,0],[-.4,.4,0],[0,.4,.4],[0,.4,-.4]]){
    const q=mesh.localToWorld(center.clone().add(new THREE.Vector3(size.x*x,size.y*y,size.z*z))).project(camera);
    if(q.z<=-1||q.z>=1||q.x<=-1||q.x>=1||q.y<=-1||q.y>=1)continue;
    v=q;break;
   }
   if(!v)continue;points[id]={x:(v.x+1)*width/2,y:(1-v.y)*height/2};ids.push(id);
  }
  for(const a of layoutCallouts(points,width,height,ids,{safeMargins:true})){
   const n=nodes.get(a.id);n.g.style.display='';n.line.setAttribute('d',a.path);n.dot.setAttribute('cx',a.x);n.dot.setAttribute('cy',a.y);n.dot.setAttribute('r','2.5');
   n.text.setAttribute('x',a.textX);n.text.setAttribute('y',a.labelY);n.text.setAttribute('text-anchor',a.textAnchor);
   n.text.removeAttribute('textLength');n.text.removeAttribute('lengthAdjust');if(n.text.textContent.length*13>a.textSpace){n.text.setAttribute('textLength',a.textSpace);n.text.setAttribute('lengthAdjust','spacingAndGlyphs')}
  }
 }
 const separation={
  'sg-bed':[0,-.4,0],'sg-column':[0,0,-.8],'sg-saddle':[0,.25,.4],'sg-table':[0,.7,.4],
  'sg-ways':[0,.35,.3],'sg-cylinder':[-.6,0,.7],'sg-piston-rod':[.6,0,.6],'sg-hydraulic-unit':[-.8,0,.2],
  'sg-hose':[-.5,.2,.4],'sg-valve':[0,0,.8],'sg-dogs':[0,0,.7],'sg-reverser':[0,.1,.9],
  'sg-feed-screw':[0,.25,.5],'sg-feed-nut':[0,.3,.6],'sg-handwheel':[0,.15,.9],'sg-ratchet':[0,0,.8],
  'sg-pawl':[.4,0,.8],'sg-wheel-head':[0,.8,-.2],'sg-spindle-motor':[0,.8,-.7],
  'sg-spindle':[0,.6,.5],'sg-bearings':[0,.65,.4],'sg-flanges':[0,.65,.6],'sg-guard':[0,.7,.8],
  'sg-chuck':[0,1,.3],'sg-chuck-control':[.8,.25,0],'sg-cabinet':[.8,0,0]
 };
 for(const p of grinderParts)if(!separation[p.id])throw Error(`Missing grinder exploded offset: ${p.id}`);
 let exploded=0,explodeTarget=0;
 function setExploded(value){explodeTarget=Number(Boolean(value));if(value)stop()}

 const onKey=e=>{if(e.key==='Escape')pick(null)};document.addEventListener('keydown',onKey);
 let x=0,z=G.crossMin,y=0,holding=true,running=false,phase='idle',elapsed=0,returnElapsed=0,returnStart=null,returnOpacity=1,angle=0,prev=performance.now(),disposed=false;
 function reportMetrics(){onMetrics({x,z,y,phase,holding,running,elapsed,trackOpacity:trackMaterial.opacity})}
 function setPose(X,Z,Y){x=Math.max(-G.tableHalfStroke,Math.min(G.tableHalfStroke,X));z=Math.max(G.crossMin,Math.min(G.crossMax,Z));y=Math.max(G.verticalMin,Math.min(G.verticalMax,Y));table.position.x=x;saddle.position.z=z;head.position.y=1.64+y;const r=grinderRod(x);piston.position.x=r.center;piston.scale.y=r.length;crossRotor.rotation.z=crossFeedAngle(z);verticalRotor.rotation.y=verticalFeedAngle(y);updateHoses(z);reportMetrics()}
 setPose(x,z,y);
 function drawTracks(t){const list=grindingTracks(t);for(let i=0;i<tracks.length;i++){const line=tracks[i],p=list[i];line.visible=Boolean(p);if(!p)continue;line.position.set((p.from+p.to)/2,.303,p.z);line.scale.x=Math.abs(p.to-p.from)}}
 function setHold(v){if(running)throw Error('请先停止磨削再切换吸盘');holding=Boolean(v);switchLever.rotation.z=holding?-.65:.65;lamp.material=holding?mat.accent:mat.dark}
 function begin(){if(explodeTarget||exploded>.001)throw Error('请先装回零件');if(!holding)throw Error('请先吸住工件');if(running)return;running=true;phase='returning';returnStart={x,z,y};returnElapsed=0;returnOpacity=trackMaterial.opacity;elapsed=0;reportMetrics()}
 function stop(){running=false;phase='idle';reportMetrics()}
 function updateValve(){const angle=lever.rotation.z,tip=new THREE.Vector3(.28*Math.sin(angle),.35-.28*Math.cos(angle),1.25),end=new THREE.Vector3(.28*Math.sin(angle),-.10,1.43);valveSpool.position.x=end.x;const d=end.clone().sub(tip);valveLink.position.copy(tip).add(end).multiplyScalar(.5);valveLink.scale.y=d.length();valveLink.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}
 updateValve();
 function applyDemo(t){const s=grindingState(t);setPose(s.x,s.z,0);lever.rotation.z=s.lever*.35;updateValve();updatePawl(t);drawTracks(t);return s}
 function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}const observer=new ResizeObserver(resize);observer.observe(viewport);resize();
 function animateFrame(now){if(disposed)return;requestAnimationFrame(animateFrame);const dt=Math.max(0,Math.min(.06,(now-prev)/1000));prev=now;if(running){angle+=dt*2*Math.PI*2;spindle.rotation.z=angle;if(phase==='returning'){returnElapsed+=dt;const back=grinderReturnState(returnStart,returnElapsed);setPose(back.x,back.z,back.y);trackMaterial.opacity=returnOpacity*back.fade;if(back.done){drawTracks(0);trackMaterial.opacity=1;phase='grinding'}}else{elapsed+=dt;const s=applyDemo(elapsed);if(s.finished){running=false;phase='done';onStatus('示意磨削完成；亮线不表示真实切削。')}}}exploded+=Math.sign(explodeTarget-exploded)*Math.min(Math.abs(explodeTarget-exploded),dt/.7);for(const m of selectable){const v=separation[m.userData.part];m.userData.mount.position.set(v[0]*exploded,v[1]*exploded,v[2]*exploded)}for(const m of meshes)if(m.userData.part==='prop')m.visible=exploded<.05;selection.update(now);controls.update();renderer.render(scene,camera);drawLabels(now);onMetrics({x,z,y,phase,holding,running,elapsed,trackOpacity:trackMaterial.opacity})}
 requestAnimationFrame(animateFrame);
 return {resetView:()=>{pick(null);selection.returnTo(new THREE.Vector3(7,4.5,9),new THREE.Vector3(0,1.2,0))},selectPart:id=>{if(id===null){pick(null);return}const m=selectable.find(o=>o.userData.part===id&&sceneVisible(o));if(!m)throw Error(`Unknown grinder part: ${id}`);pick(m)},hoverPart:id=>{const m=id?selectable.find(o=>o.userData.part===id&&sceneVisible(o)):null;hover=m?.userData.instance||null;selection.hover(hover)},setLabels:value=>{showAll=Boolean(value)},setExploded,exploded:()=>exploded,dispose:()=>{disposed=true;observer.disconnect();controls.dispose();document.removeEventListener('keydown',onKey);for(const t of tracks)t.geometry.dispose();trackMaterial.dispose();renderer.dispose();renderer.domElement.remove();calloutSvg?.replaceChildren()},begin,stop,setHold,setCross:value=>{if(running)throw Error('请先停止磨削');setPose(x,value,y)},setVertical:value=>{if(running)throw Error('请先停止磨削');setPose(x,z,value)},front:()=>{camera.position.set(0,3.3,11);controls.target.set(0,1.2,0)},oblique:()=>{camera.position.set(7,4.5,9);controls.target.set(0,1.2,0)},hydraulicView:()=>{camera.position.set(4,2.4,5.8);controls.target.set(0,.78,1.0)},wheelView:()=>{camera.position.set(3,3.0,4);controls.target.set(0,1.64+y,0)},ratchetView:()=>{camera.position.set(1.5,1.55,3.9);controls.target.set(0,.5,1.55)},state:()=>({x,z,y,holding,running,phase,elapsed,angle,trackOpacity:trackMaterial.opacity,rod:grinderRod(x),crossAngle:crossRotor.rotation.z,verticalAngle:verticalRotor.rotation.y,lever:lever.rotation.z,valvePosition:valveSpool.position.x,pawl:pawl.rotation.z,pawlLift:pawlTip.position.x-pawlRadius-.014,hoseEndpoints:hoseEndpoints.map(pair=>pair.map(p=>[...p]))}),inspectDemo:t=>{stop();elapsed=t;phase='grinding';applyDemo(t);root.updateMatrixWorld(true)},inspectPose:(X,Z,Y,held=true,wheelAngle=0)=>{stop();setPose(X,Z,Y);spindle.rotation.z=wheelAngle;setHold(held);root.updateMatrixWorld(true)},bounds:()=>{root.updateMatrixWorld(true);return meshes.map(m=>{const b=new THREE.Box3().setFromObject(m,true);return {id:m.userData.part,instance:m.userData.instance,name:m.name,min:b.min.toArray(),max:b.max.toArray(),visible:sceneVisible(m)}})},visuals:()=>selectable.map(m=>({id:m.userData.part,instance:m.userData.instance}))};
}
