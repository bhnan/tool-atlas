import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createSelectionController} from './selection.js';
import {MM_TO_SCENE,LEAD_MM,MILL,BELT,releaseSafeZ,axisAngle,axisTravel,beltDimensions,beltPoint,beltState,machiningState,CUT_CORNERS} from './cnc-kinematics.js';

// Teaching model: positions, belt ratio and 10 mm lead are illustrations.
// Machine X = world X, machine Y = world Z, machine Z = world Y.
export function mountModel({viewport,onSelect=()=>{},onHover=()=>{},onMarkers=()=>{},onState=()=>{}}){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;viewport.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,100),controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=4;controls.maxDistance=24;
 const defaultTarget=new THREE.Vector3(0,2.5,0),defaultPosition=new THREE.Vector3(9,7.2,12);
 camera.position.copy(defaultPosition);controls.target.copy(defaultTarget);controls.update();
 const hemi=new THREE.HemisphereLight(0xffffff,0x91a099,2);scene.add(hemi);const light=new THREE.DirectionalLight(0xfff5df,2.5);light.position.set(6,12,8);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-8,right:8,top:9,bottom:-6,near:.5,far:35});scene.add(light);
 const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.78,...extra});
 const mats={frame:material(0x4d806b),moving:material(0x93afa0),steel:material(0x84918b,{metalness:.25}),dark:material(0x46514b),copper:material(0xb87546),gold:material(0xd0a55c),rubber:material(0x242d2b),screen:material(0x506c7a),section:material(0xa4b3aa,{side:THREE.DoubleSide}),cut:material(0xe07a18),work:material(0xbab9af)};
 const world=new THREE.Group();scene.add(world);const clickable=[],visual=[],markers={},explodables=[],solidScrewCores=[];
 const wrap=(parent,pos=[0,0,0],explode=[0,0,0])=>{let anchor=new THREE.Group(),g=new THREE.Group();anchor.position.set(...pos);anchor.add(g);parent.add(anchor);explodables.push({g,explode:new THREE.Vector3(...explode)});return g};
 function part(id,g,m,parent){const mesh=new THREE.Mesh(g,m);mesh.userData.part=id;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);clickable.push(mesh);visual.push(mesh);if(!markers[id])markers[id]=mesh;return mesh}
 function box(id,w,h,d,m,parent,x=0,y=0,z=0){const o=part(id,new THREE.BoxGeometry(w,h,d),m,parent);o.position.set(x,y,z);return o}
 function cyl(id,r1,r2,len,m,parent,x=0,y=0,z=0,segments=28,start=0,arc=2*Math.PI){const o=part(id,new THREE.CylinderGeometry(r1,r2,len,segments,1,false,start,arc),m,parent);o.position.set(x,y,z);return o}
 function prop(g,m,parent,x=0,y=0,z=0){let o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 // A one-piece C-shaped casting: base and upright stay fixed together.
 const frame=wrap(world,[0,0,0],[0,-.25,0]);
 // Base has a recessed centre channel: the Y drive is visible and clears the saddle.
 box('cnc-frame',4.4,.04,MILL.baseDepth,mats.frame,frame,0,.02,MILL.baseZ);
 for(const sign of [-1,1])box('cnc-frame',1.93,.34,MILL.baseDepth,mats.frame,frame,sign*1.235,.21,MILL.baseZ);
 box('cnc-frame',2.15,MILL.pillarHeight,MILL.pillarDepth,mats.frame,frame,0,MILL.pillarY,MILL.pillarZ);
 box('cnc-frame',2.15,.38,1.22,mats.frame,frame,0,MILL.capY,MILL.pillarZ+.27);
 // Two Y guide rails are anchored to the base. Slides are under the saddle.
 for(const x of [-1.2,1.2])box('cnc-linear-rail',.09,.09,MILL.yRailLength,mats.dark,frame,x,.43,0);
 const saddle=new THREE.Group();world.add(saddle);saddle.position.y=MILL.saddleY;
 const saddleSkin=wrap(saddle,[0,0,0],[-.3,-.1,-.9]);// Two sides and a thin bridge leave the Y screw/nut visible in a central slot.
 const saddleSide=(MILL.saddleWidth-.4)/2;
 for(const sign of [-1,1])box('cnc-saddle',saddleSide,MILL.saddleHeight,MILL.saddleDepth,mats.moving,saddleSkin,sign*(.2+saddleSide/2),0,0);
 box('cnc-saddle',.4,.08,MILL.saddleDepth,mats.moving,saddleSkin,0,.09,0);
 for(const x of [-1.2,1.2])for(const z of [-.55,.55])box('cnc-linear-block',.20,.14,.25,mats.steel,saddle,x,-.11,z);
 // X guides are fixed to the Y saddle, and X blocks move with the table.
 const xDriveDetails=[];for(const z of [-.55,.55])xDriveDetails.push(box('cnc-linear-rail',MILL.xRailLength,.09,.09,mats.dark,saddle,0,.18,z));
 const table=new THREE.Group();saddle.add(table);table.position.y=MILL.tableY-MILL.saddleY;
 const tableSkin=wrap(table,[0,0,0],[0,.45,0]);box('cnc-table',MILL.tableWidth,MILL.tableHeight,MILL.tableDepth,mats.steel,tableSkin);
 for(const z of [-.55,.55])for(const x of [-.8,.8])xDriveDetails.push(box('cnc-linear-block',.26,.14,.19,mats.steel,table,x,-.12,z));
 for(const z of [-.48,-.16,.16,.48]){const groove=prop(new THREE.BoxGeometry(2.75,.01,.035),mats.dark,tableSkin,0,.106,z);groove.castShadow=false}
 // Props are deliberately outside selectable and part-count arrays.
 const work=prop(new THREE.BoxGeometry(MILL.workWidth,MILL.workHeight,MILL.workDepth),mats.work,table,0,MILL.workY-MILL.tableY,0);work.name='workpiece-prop';
 const workTop=.345;
 const cutGeometry=new THREE.BufferGeometry();const cutBuffer=new Float32Array(3*160);cutGeometry.setAttribute('position',new THREE.BufferAttribute(cutBuffer,3).setUsage(THREE.DynamicDrawUsage));cutGeometry.setDrawRange(0,0);
 const cutLine=new THREE.Line(cutGeometry,new THREE.LineBasicMaterial({color:0xd96c00,linewidth:3}));cutLine.position.y=workTop;cutLine.name='groove-prop';table.add(cutLine);
 // Z guides on the upright; four sliders move with the spindle-head carriage.
 for(const x of [-.72,.72])box('cnc-linear-rail',.1,4.0,.1,mats.dark,frame,x,3.0,MILL.columnHardwareZ);
 const head=new THREE.Group();world.add(head);head.position.set(0,MILL.headY,0);
 const headRear=wrap(head,[0,0,0],[.45,.1,-.2]),headFront=wrap(head,[0,0,0],[.55,.1,.55]);
 // Recess behind the carriage keeps the fixed Z screw clear through the full stroke.
 box('cnc-head',2.0,.72,MILL.headRearDepth,mats.moving,headRear,0,.12,MILL.headRearZ);
 for(const x of [-.72,.42,.72])box('cnc-head',.18,.26,.10,mats.moving,headRear,x,0,-1.55);
 box('cnc-head',2.0,.72,.80,mats.moving,headFront,0,.12,.30);
 for(const x of [-.72,.72])for(const y of [-.28,.28])box('cnc-linear-block',.20,.26,.18,mats.steel,head,x,y,MILL.columnHardwareZ);
 // Each axis: fixed motor case and end supports, rotor + coupling + screw
 // rotate together. The ball nut is parented to its moving slide.
 function makeAxis(parent,{direction,length,position,motorAtPositive=false,motorRadius=.19}){
  const base=new THREE.Group();base.position.set(...position);if(direction==='x')base.rotation.z=-Math.PI/2;if(direction==='y')base.rotation.x=Math.PI/2;parent.add(base);
  const shaftWrap=wrap(base,[0,0,0],[.22,0,.12]),rotor=new THREE.Group();shaftWrap.add(rotor);
  const solidCore=cyl('cnc-ball-screw',.055,.055,length,mats.steel.clone(),rotor);solidScrewCores.push(solidCore);
  const lead=LEAD_MM*MM_TO_SCENE,turns=length/lead,count=Math.ceil(turns*20),pts=[];
  for(let i=0;i<=count;i++){let a=i/count*turns*2*Math.PI;pts.push(new THREE.Vector3(.058*Math.cos(a),-length/2+length*i/count,.058*Math.sin(a)))}
  part('cnc-ball-screw',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),count,.009,5,false),mats.dark,rotor);
  for(const sign of [-1,1])box('cnc-screw-support',.25,.16,.25,mats.steel,base,0,sign*(length/2-.04),0);
  const sign=motorAtPositive?1:-1,motorPos=sign*(length/2+.36);
  const motorSkin=wrap(base,[0,motorPos,0],[.35,0,.15]);cyl('cnc-servo-motor',motorRadius,motorRadius,.42,mats.dark,motorSkin);
  // Coupling and the exposed motor output rotate with the threaded screw.
  const coupling=new THREE.Group();coupling.position.y=sign*(length/2+.09);base.add(coupling);cyl('cnc-coupling',.095,.095,.18,mats.gold,coupling);box('cnc-coupling',.12,.05,.025,mats.dark,coupling,0,0,.09);
  const motorRotor=new THREE.Group();motorRotor.position.y=sign*(length/2+.26);base.add(motorRotor);cyl('cnc-servo-motor',.10,.10,.10,mats.steel,motorRotor);box('cnc-servo-motor',.12,.03,.02,mats.copper,motorRotor,0,0,.09);
  return {rotor,coupling,motorRotor,motorSkin};
 }
 // Pedestals connect both Y bearing seats down to the base channel floor.
 for(const sign of [-1,1])box('cnc-frame',.25,.305,.16,mats.frame,frame,0,.1925,sign*(MILL.yScrewLength/2-.04));
 const yAxis=makeAxis(frame,{direction:'y',length:MILL.yScrewLength,position:[0,MILL.yScrewY,0],motorAtPositive:true,motorRadius:.16});
 const xAxis=makeAxis(saddle,{direction:'x',length:2.9,position:[0,.22,0]});
 const zAxis=makeAxis(frame,{direction:'z',length:MILL.zScrewLength,position:[.42,MILL.zScrewY,MILL.columnHardwareZ],motorAtPositive:true});
 const defaultScrewMarker=markers['cnc-ball-screw'];
 // Nuts are attached to the corresponding moving component, not the screw.
 const yNut=box('cnc-ball-nut',.24,.18,.24,mats.gold,saddle,0,MILL.yScrewY-MILL.saddleY,0);box('cnc-ball-nut',.20,.02,.20,mats.gold,saddle,0,.045,0);
 const xNut=box('cnc-ball-nut',.24,.18,.24,mats.gold,table,0,-.17,0);xDriveDetails.push(xNut);
 const zNut=box('cnc-ball-nut',.24,.24,.20,mats.gold,head,.42,0,MILL.columnHardwareZ);
 // Spindle, drawbar, tapered holder and draw-stud are a half-section when cut.
 const spindleAssembly=new THREE.Group();spindleAssembly.position.set(0,-.10,.30);head.add(spindleAssembly);
 const spindleRotating=new THREE.Group();spindleAssembly.add(spindleRotating);
 const shaftLength=MILL.spindleTop-MILL.spindleBottom,shaftCenter=(MILL.spindleTop+MILL.spindleBottom)/2;
 const spindleFull=cyl('cnc-spindle',MILL.spindleOuter,MILL.spindleOuter,shaftLength,mats.steel,spindleRotating,0,shaftCenter,0,40);
 // The visible half-section has a bore for the drawbar and spring stack,
 // widening into a tapered tool-holder seat at the lower end. Keep the section
 // facing the camera while the shaft and drawbar rotate inside it.
 const sectionGroup=new THREE.Group();spindleAssembly.add(sectionGroup);
 const profile=[[MILL.spindleOuter,MILL.spindleBottom],[MILL.spindleOuter,MILL.spindleTop],[MILL.spindleUpperBore,MILL.spindleTop],[MILL.spindleUpperBore,.18],[MILL.spindleBore,.18],[MILL.spindleBore,MILL.spindleTaperTopY],[MILL.spindleTaperBottom,MILL.spindleBottom],[MILL.spindleOuter,MILL.spindleBottom]];
 part('cnc-spindle',new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),48,Math.PI/2,Math.PI),mats.steel,sectionGroup);
 const cutFace=new THREE.Shape();profile.forEach(([r,y],i)=>i?cutFace.lineTo(r,y):cutFace.moveTo(r,y));cutFace.closePath();
 for(const side of [0,Math.PI]){const face=part('cnc-spindle',new THREE.ShapeGeometry(cutFace),mats.section,sectionGroup);face.rotation.y=side}
 sectionGroup.visible=false;
 // Spindle shaft bridges the bearing-supported shaft to its upper belt pulley.
 cyl('cnc-spindle',.07,.07,.50,mats.steel,spindleRotating,0,.70,0);
 for(const y of [-.34,.35]){const b=part('cnc-spindle-bearing',new THREE.TorusGeometry(MILL.bearingRingRadius,MILL.bearingTube,10,36),mats.dark,spindleAssembly);b.rotation.x=Math.PI/2;b.position.y=y}
 const drawbar=new THREE.Group();spindleRotating.add(drawbar);cyl('cnc-drawbar',.047,.047,1.15,mats.gold,drawbar,0,.06,0);
 const springStack=new THREE.Group();spindleRotating.add(springStack);springStack.position.y=.20;
 for(let i=0;i<8;i++){const profile=[new THREE.Vector2(.055,0),new THREE.Vector2(.12,.025),new THREE.Vector2(.12,.035),new THREE.Vector2(.055,.010),new THREE.Vector2(.055,0)];let w=part('cnc-disc-spring',new THREE.LatheGeometry(profile,28),mats.copper,springStack);w.position.y=i*.045}
 const piston=wrap(head,[0,.93,.30],[0,.3,.1]);cyl('cnc-release-cylinder',.20,.20,.38,mats.dark,piston);const pistonRod=cyl('cnc-release-cylinder',.055,.055,.22,mats.steel,piston,0,-.29,0);
 const holder=new THREE.Group();spindleRotating.add(holder);const holderSeatedY=(MILL.spindleBottom+MILL.spindleTaperTopY)/2,holderLength=MILL.spindleTaperTopY-MILL.spindleBottom;holder.position.y=holderSeatedY;
 cyl('cnc-tool-holder',MILL.spindleTaperTop,MILL.spindleTaperBottom,holderLength,mats.steel,holder);const stud=cyl('cnc-pull-stud',.06,.06,.16,mats.gold,holder,0,.25,0);cyl('cnc-pull-stud',.085,.06,.10,mats.gold,holder,0,.35,0);
 const tool=prop(new THREE.CylinderGeometry(.075,.065,.32,16),mats.dark,holder,0,-.34,0);tool.name='end-mill-prop';
 // Flute marks are explanatory props, not selectable parts.
 for(let i=0;i<3;i++){let mark=prop(new THREE.BoxGeometry(.018,.28,.018),mats.steel,holder,Math.cos(i*2*Math.PI/3)*.068,-.34,Math.sin(i*2*Math.PI/3)*.068);mark.rotation.y=i*2*Math.PI/3}
 // Main spindle motor and open synchronous belt. Pitch radii and integer tooth
 // count satisfy the same linear belt speed on 18- and 27-tooth pulleys.
 const beltSpec=beltDimensions(),beltY=.69,beltZ=.30,motorCenter=-beltSpec.d;
 const mainMotor=wrap(head,[motorCenter,1.14,beltZ],[-.5,.2,0]);cyl('cnc-spindle-motor',.23,.23,.63,mats.dark,mainMotor);const motorRotor=new THREE.Group();motorRotor.position.y=-.36;mainMotor.add(motorRotor);cyl('cnc-spindle-motor',.12,.12,.14,mats.copper,motorRotor);
 const smallPulley=new THREE.Group(),largePulley=new THREE.Group();smallPulley.position.set(motorCenter,beltY,beltZ);largePulley.position.set(0,beltY,beltZ);head.add(smallPulley,largePulley);
 function pulley(group,r,n,base){cyl('cnc-pulley',r,r,.12,mats.steel,group);for(let i=0;i<n;i++){const a=base+i*2*Math.PI/n,o=box('cnc-pulley',.035,.10,.025,mats.steel,group,r*Math.cos(a),0,r*Math.sin(a));o.rotation.y=-a}}
 const bs=beltState(0);pulley(smallPulley,BELT.motorRadius,BELT.motorTeeth,bs.motorToothBase);pulley(largePulley,BELT.spindleRadius,BELT.spindleTeeth,bs.spindleToothBase);
 const beltPts=[];for(let i=0;i<=300;i++){const p=beltPoint(i*beltSpec.total/300);beltPts.push(new THREE.Vector3(p.x,beltY,p.z+beltZ))}
 const beltPath=new THREE.CatmullRomCurve3(beltPts,true,'centripetal');part('cnc-timing-belt',new THREE.TubeGeometry(beltPath,350,.018,8,true),mats.rubber,head);
 const beltMarks=[];for(let i=0;i<BELT.beltTeeth;i++)beltMarks.push(box('cnc-timing-belt',.024,.035,.024,mats.gold,head));
 // CNC controller is one conceptual unit: cabinet plus operating panel.
 const control=wrap(world,[MILL.controlX,1.30,-.4],[.5,0,.3]);box('cnc-control',.75,2.35,.72,mats.frame,control);box('cnc-control',.48,.36,.05,mats.screen,control,0,.65,.39);for(let i=0;i<6;i++)box('cnc-control',.05,.05,.03,mats.gold,control,-.17+(i%3)*.17,.23-Math.floor(i/3)*.15,.38);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.16}));ground.rotation.x=-Math.PI/2;ground.position.y=-.02;ground.receiveShadow=true;scene.add(ground);
 function theme(){const dark=document.documentElement.dataset.theme==='dark';hemi.intensity=dark?2.6:2;light.intensity=dark?3:2.5;ground.material.opacity=dark?.35:.16}theme();window.addEventListener('atlas-theme-change',theme);
 // In the dedicated X drive view, keep the actual X motor, coupling, nut and
 // sliders legible while the selected screw ghosts unrelated structures.
 for(const group of [xAxis.motorSkin,xAxis.motorRotor,xAxis.coupling,xAxis.rotor])group.traverse(o=>{if(o.isMesh)xDriveDetails.push(o)});
 const xDriveMaterials=xDriveDetails.map(o=>[o,o.material]);let inspectX=false;
 const selection=createSelectionController({meshes:visual,camera,controls,childrenOf:()=>[]});
 function otherView(){if(inspectX){inspectX=false;selection.hover(null)}}
 let expanded=false,opening=0,cutaway=false,released=false,machining=false,spindleRunning=false,start=0,disposed=false,last=performance.now(),phase=0;
 let values={x:0,y:0,z:0},progress=0,initial={x:0,y:0,z:0},phaseStart=0;
 function setAxis(axis,mm){if(!['x','y','z'].includes(axis)||!Number.isFinite(mm))throw new Error('invalid axis');const ranges={x:[-80,80],y:[-75,75],z:[(released||releaseVisual>0)?releaseSafeZ():MILL.zMin,MILL.zMax]};values[axis]=Math.max(ranges[axis][0],Math.min(ranges[axis][1],mm));updateAxes()}
 function updateAxes(){
  table.position.x=axisTravel(values.x);saddle.position.z=axisTravel(values.y);head.position.y=MILL.headY+axisTravel(values.z);
  for(const [v,a] of [[values.x,xAxis],[values.y,yAxis],[values.z,zAxis]]){const ang=axisAngle(v);a.rotor.rotation.y=ang;a.coupling.rotation.y=ang;a.motorRotor.rotation.y=ang}
 }
 function setCutaway(v){cutaway=Boolean(v);headFront.visible=!cutaway;spindleFull.visible=!cutaway;sectionGroup.visible=cutaway;onState({cutaway,released,machining,...values})}
 let releaseVisual=0;
 function setReleased(v){if(v&&spindleRunning)throw new Error('请先停止主轴再松刀');if(machining)throw new Error('加工中不能松刀，请先停止');if(v&&values.z<releaseSafeZ())throw new Error(`请先将 Z 升至 ${releaseSafeZ()} mm 或更高再松刀`);released=Boolean(v);onState({cutaway,released,machining,...values})}
 function animateRelease(dt){const target=Number(released);releaseVisual+=Math.sign(target-releaseVisual)*Math.min(Math.abs(target-releaseVisual),dt/.7);pistonRod.position.y=-.29-.13*releaseVisual;drawbar.position.y=-.13*releaseVisual;springStack.scale.y=1-.4*releaseVisual;holder.position.y=holderSeatedY-MILL.releaseStroke*releaseVisual}
 function drawGroove(p){
  const n=Math.min(4,Math.max(0,p));if(n<=0){cutGeometry.setDrawRange(0,0);return}
  const points=[];for(let i=0;i<=Math.floor(n);i++){const c=CUT_CORNERS[Math.min(i,4)];points.push([-c[0]*MM_TO_SCENE,.30-c[1]*MM_TO_SCENE])}
  if(n<4){let i=Math.floor(n),f=n-i,a=CUT_CORNERS[i],b=CUT_CORNERS[i+1];points.push([-(a[0]+(b[0]-a[0])*f)*MM_TO_SCENE,.30-(a[1]+(b[1]-a[1])*f)*MM_TO_SCENE])}
  points.forEach(([x,z],i)=>{cutBuffer[i*3]=x;cutBuffer[i*3+1]=0;cutBuffer[i*3+2]=z});cutGeometry.attributes.position.needsUpdate=true;cutGeometry.setDrawRange(0,points.length);cutGeometry.computeBoundingSphere();
 }
 function setSpindleRunning(v){if(v&&expanded)throw new Error('请先装回机床');if(v&&(released||releaseVisual>0))throw new Error('请先装刀并等待装刀动作完成');if(machining)throw new Error('加工中不能单独切换主轴');spindleRunning=Boolean(v)}
 function begin(){if(expanded)throw new Error('请先装回机床');if(released||releaseVisual>0)throw new Error('请先装刀并等待装刀动作完成');initial={...values};phaseStart=phase;spindleRunning=false;machining=true;start=performance.now();progress=0;drawGroove(0);updateAxes();onState({cutaway,released,machining,...values})}
 function stop(){machining=false;onState({cutaway,released,machining,...values})}
 const pointer=new THREE.Vector2(),ray=new THREE.Raycaster();let down=null,hovered=null;
 function hit(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(clickable.filter(o=>o.visible&&o.parent.visible),false)[0]?.object.userData.part||null}
 renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
 renderer.domElement.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5)onSelect(hit(e));down=null});
 renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const id=hit(e);if(id!==hovered){hovered=id;onHover(id)}});
 renderer.domElement.addEventListener('pointerleave',()=>{hovered=null;onHover(null)});
 const resize=()=>{const w=viewport.clientWidth,h=viewport.clientHeight||520;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(viewport);resize();updateAxes();setCutaway(false);setReleased(false);
 function render(now){if(disposed)return;requestAnimationFrame(render);const dt=Math.min(.05,(now-last)/1000);last=now;animateRelease(dt);opening+=(Number(expanded)-opening)*Math.min(1,dt*5);for(const item of explodables)item.g.position.copy(item.explode).multiplyScalar(opening);
  if(machining){const t=(now-start)/1000,s=machiningState(t,initial);values.x=s.x;values.y=s.y;values.z=s.z;progress=s.progress;phase=phaseStart+s.spindleMotorAngle*BELT.motorRadius;updateAxes();drawGroove(progress);if(t>=15){machining=false;onState({cutaway,released,machining,...values})}}else if(spindleRunning){phase+=dt*4*BELT.motorRadius}
  const state=beltState(phase);smallPulley.rotation.y=state.motorRotation;largePulley.rotation.y=state.spindleRotation;motorRotor.rotation.y=state.motorRotation;spindleRotating.rotation.y=state.spindleRotation;
  for(let i=0;i<beltMarks.length;i++){const p=beltPoint(i*beltSpec.pitch+phase);beltMarks[i].position.set(p.x,beltY,p.z+beltZ)}
  selection.update(now);if(inspectX&&selection.selected)for(const [part,material] of xDriveMaterials)part.material=material;for(const core of solidScrewCores){if(core.material.transparent||core.material.opacity!==1){core.material.transparent=false;core.material.opacity=1;core.material.depthWrite=true;core.material.needsUpdate=true}}controls.update();if(cutaway){const p=spindleAssembly.getWorldPosition(new THREE.Vector3());sectionGroup.rotation.y=Math.atan2(camera.position.x-p.x,camera.position.z-p.z)}renderer.render(scene,camera);const out={};for(const [id,obj] of Object.entries(markers)){obj.updateWorldMatrix(true,false);const p=new THREE.Vector3();obj.getWorldPosition(p);p.project(camera);out[id]={x:(p.x+1)*viewport.clientWidth/2,y:(1-p.y)*viewport.clientHeight/2}}onMarkers(out,viewport.clientWidth,viewport.clientHeight);
 }
 requestAnimationFrame(render);
 return {setAxis,begin,stop,setCutaway,setReleased,setSpindleRunning,focusX:()=>{inspectX=true;markers['cnc-ball-screw']=xAxis.rotor;selection.returnTo(new THREE.Vector3(4.4,2.7,5.6),new THREE.Vector3(table.position.x,.75,saddle.position.z))},focusY:()=>{otherView();markers['cnc-ball-screw']=yAxis.rotor;selection.returnTo(new THREE.Vector3(3.1,2.4,4.6),new THREE.Vector3(0,.32,.65))},focusZ:()=>{otherView();markers['cnc-ball-screw']=zAxis.rotor;selection.returnTo(new THREE.Vector3(3.0,3.8,2.7),new THREE.Vector3(.42,3.25,MILL.columnHardwareZ))},focusSpindle:()=>{otherView();selection.returnTo(new THREE.Vector3(2.8,4.7,4.0),new THREE.Vector3(0,head.position.y,.3))},explode:v=>{if(v&&spindleRunning)throw new Error('请先停止主轴再拆开');if(v&&machining)throw new Error('加工中不能拆开');expanded=Boolean(v)},select:id=>{otherView();selection.select(id)},hover:id=>selection.hover(id),resetView:()=>{otherView();markers['cnc-ball-screw']=defaultScrewMarker;selection.returnTo(defaultPosition,defaultTarget)},getState:()=>({cutaway,released,machining,spindleRunning,...values,progress}),getDiagnostics:()=>{world.updateMatrixWorld(true);const worldPos=o=>o.getWorldPosition(new THREE.Vector3()).toArray();return {screwAngles:{x:xAxis.rotor.rotation.y,y:yAxis.rotor.rotation.y,z:zAxis.rotor.rotation.y},motorAngles:{x:xAxis.motorRotor.rotation.y,y:yAxis.motorRotor.rotation.y,z:zAxis.motorRotor.rotation.y},nuts:{x:worldPos(xNut),y:worldPos(yNut),z:worldPos(zNut)},belt:{motor:smallPulley.rotation.y,spindle:largePulley.rotation.y},lead:LEAD_MM,cores:solidScrewCores.map(c=>({opacity:c.material.opacity,transparent:c.material.transparent})),spindle:{fullVisible:spindleFull.visible,sectionVisible:sectionGroup.visible,rotation:sectionGroup.rotation.y},release:{visual:releaseVisual,pistonY:pistonRod.position.y,drawbarY:drawbar.position.y,springScaleY:springStack.scale.y,holderY:holder.position.y}}},dispose:()=>{disposed=true;observer.disconnect();controls.dispose();renderer.dispose()}};
}
