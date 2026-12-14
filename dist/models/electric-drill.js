import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createSelectionController } from './selection.js';
import { get } from '../data/graph.js';
import {TRAIN,CHUCK,gearOutline,trainState,trainCenterDistance,chuckGearState,chuckJawState} from './gear-geometry.js';
import {bevelGeometry} from './bevel-geometry.js';
import {DRILL_HOUSING_PROFILE} from './drill-housing.js';
import {initialElectricState,electricSetSpeed,electricToggleKey,electricAdvance,electricSetGrip,hasAncestor} from './electric-interlock.js';

// A teaching diagram, not the measured construction of a particular drill.
export function mountModel({viewport,onSelect=()=>{},onHover=()=>{},onMarkers=()=>{},onState=()=>{}}){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;viewport.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,100);
 const resetView=()=>{camera.position.set(3,3,14);controls.target.set(0,.2,0);controls.update()};
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=5;controls.maxDistance=18;resetView();
 const hemi=new THREE.HemisphereLight(0xffffff,0x98ae9d,2);scene.add(hemi);
 const light=new THREE.DirectionalLight(0xfff5db,2.4);light.position.set(4,8,7);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-7;light.shadow.camera.right=7;light.shadow.camera.top=7;light.shadow.camera.bottom=-7;scene.add(light);
 const material=(color,opts={})=>new THREE.MeshStandardMaterial({color,roughness:.72,...opts});
 const mats={shell:material(0x4d806b),motor:material(0x9baba1),copper:material(0xb87546),steel:material(0x84918b,{metalness:.45}),dark:material(0x46514b),plastic:material(0x344f46),gold:material(0xd0a55c)};
 const world=new THREE.Group();scene.add(world);const clickable=[],markers={},selectable=[];
 function add(id,geometry,mat,parent=world){const mesh=new THREE.Mesh(geometry,mat);mesh.userData.part=id;mesh.userData.original=mat;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);clickable.push(mesh);selectable.push(mesh);if(!markers[id])markers[id]=mesh;return mesh}
 function box(id,w,h,d,mat,x,y,z,parent=world){let m=add(id,new THREE.BoxGeometry(w,h,d),mat,parent);m.position.set(x,y,z);return m}
 function cylinder(id,r1,r2,len,mat,x,y,z,parent=world){let m=add(id,new THREE.CylinderGeometry(r1,r2,len,32),mat,parent);m.rotation.z=Math.PI/2;m.position.set(x,y,z);return m}
 // Each side is a single solid half of a pistol-shaped case. Exploding moves them sideways.
 const shape=new THREE.Shape();shape.moveTo(...DRILL_HOUSING_PROFILE[0]);for(const point of DRILL_HOUSING_PROFILE.slice(1))shape.lineTo(...point);shape.closePath();
 const shellGeometry=new THREE.ExtrudeGeometry(shape,{depth:.27,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2});
 const left=new THREE.Group(),right=new THREE.Group();world.add(left,right);
 add('housing-left',shellGeometry,mats.shell,left);add('housing-right',shellGeometry,mats.shell,right);
 left.position.z=-.32;right.position.z=.05;
 // Components stand inside the half-shells and are deliberately enlarged for legibility.
 const rotating=new THREE.Group();world.add(rotating);rotating.position.set(-.95,.10,0);
 cylinder('armature-core',.32,.32,1.13,mats.motor,0,0,0,rotating);
 for(let i=0;i<8;i++){let rib=box('armature-winding',.9,.06,.06,mats.copper,0,Math.cos(i*Math.PI/4)*.30,Math.sin(i*Math.PI/4)*.30,rotating);rib.rotation.x=i*Math.PI/4}
 cylinder('commutator',.23,.23,.25,mats.copper,-.72,0,0,rotating);
 markers['armature']=rotating;
 for(const y of [-.49,.49])box('field-coil',1.05,.22,.43,mats.copper,-.95,y,0);
 for(const z of [-.30,.30]){box('brush-holder',.22,.22,.12,mats.plastic,-1.66,.08,z);box('carbon-brush',.15,.13,.09,mats.dark,-1.66,.08,z*.7)}
 const fan=new THREE.Group();world.add(fan);fan.position.set(-1.9,.1,0);
 cylinder('cooling-fan',.23,.23,.12,mats.plastic,0,0,0,fan);
 for(let i=0;i<5;i++){let b=box('cooling-fan',.08,.22,.09,mats.plastic,0,Math.cos(i*Math.PI*2/5)*.25,Math.sin(i*Math.PI*2/5)*.25,fan);b.rotation.x=i*Math.PI*2/5}
 const trigger=box('trigger-switch',.47,.40,.34,mats.gold,-1.10,-.66,0);trigger.rotation.z=.13;
 // Two involute spur stages on parallel X axes. Stage 1 and stage 2 occupy
 // separate X planes; the first and last shafts are coaxial (reverted train).
 const mainY=.10,middleY=mainY+trainCenterDistance(),gear1=new THREE.Group(),gear2=new THREE.Group(),pinion1=new THREE.Group(),pinion2=new THREE.Group();
 world.add(gear1,gear2,pinion1,pinion2);pinion1.position.set(.14,mainY,0);gear1.position.set(.14,middleY,0);pinion2.position.set(.42,middleY,0);gear2.position.set(.42,mainY,0);
 function involuteGear(group,teeth,id){
  const points=gearOutline(teeth),shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);for(const [x,y] of points.slice(1))shape.lineTo(x,y);shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:.075,steps:1,bevelEnabled:false,curveSegments:2});geometry.rotateY(Math.PI/2);geometry.translate(-.0375,0,0);add(id,geometry,mats.steel,group);
 }
 involuteGear(pinion1,TRAIN.teeth[0],'gear-stage-one');involuteGear(gear1,TRAIN.teeth[1],'gear-stage-one');involuteGear(pinion2,TRAIN.teeth[2],'gear-stage-two');involuteGear(gear2,TRAIN.teeth[3],'gear-stage-two');
 // The intermediate shaft carries both the large first gear and second pinion.
 cylinder('gear-stage-one',.028,.028,.42,mats.dark,.28,middleY,0);
 cylinder('armature-core',.034,.034,.56,mats.dark,-.14,mainY,0);
 cylinder('spindle',.045,.045,1.24,mats.steel,1.02,mainY,0);
 cylinder('bearing',.10,.10,.10,mats.dark,.57,mainY,0);cylinder('bearing',.10,.10,.10,mats.dark,1.35,mainY,0);
 const chuck=new THREE.Group();world.add(chuck);chuck.position.set(1.95,.1,0);
 cylinder('chuck-body',.31,.31,.80,mats.steel,0,0,0,chuck);
 // Key guide: an open annular sleeve attached to the body, aligned with
 // the radial key axis. It is a visible teaching socket, not a machined bore.
 box('chuck-body',.32,.06,.10,mats.steel,-.29,.30,0,chuck);
 const keyGuide=add('chuck-body',new THREE.TorusGeometry(.075,.025,12,32),mats.steel,chuck);keyGuide.rotation.x=Math.PI/2;keyGuide.position.set(CHUCK.apexOffsetX,.33,0);
 const keySocket=add('chuck-body',new THREE.CircleGeometry(.050,24),mats.dark,chuck);keySocket.rotation.x=-Math.PI/2;keySocket.position.set(CHUCK.apexOffsetX,.331,0);
 const chuckRing=new THREE.Group();chuck.add(chuckRing);chuckRing.position.x=CHUCK.apexOffsetX;
 function bevelMesh(teeth,mateTeeth,id,orientation,parent){
  const g=bevelGeometry(teeth,mateTeeth,CHUCK.module,CHUCK.faceWidth),geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(g.vertices,3));geo.setIndex(g.indices);geo.computeVertexNormals();
  if(orientation==='x')geo.rotateY(Math.PI/2);else geo.rotateX(-Math.PI/2);
  return add(id,geo,mats.steel,parent);
 }
 // The ring and key pinion share a pitch-cone apex and use 24:12 teeth.
 bevelMesh(CHUCK.ringTeeth,CHUCK.keyTeeth,'chuck-ring','x',chuckRing);
 const jaws=[];
 for(let i=0;i<3;i++){const jaw=box('chuck-jaw',.45,.10,.10,mats.dark,.49,0,0,chuck);jaw.userData.angle=i*Math.PI*2/3;jaws.push(jaw)}
 markers['chuck']=chuck;
 // Drill bit is an external teaching prop, not a counted drill component.
 const bit=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,1.05,12),mats.steel);bit.rotation.z=Math.PI/2;bit.position.set(.84,0,0);bit.castShadow=true;chuck.add(bit);
 const key=new THREE.Group();world.add(key);key.position.set(chuck.position.x+CHUCK.apexOffsetX,chuck.position.y+.4,0);key.visible=false;
 const keyPinion=new THREE.Group();key.add(keyPinion);
 bevelMesh(CHUCK.keyTeeth,CHUCK.ringTeeth,'chuck-key','y',keyPinion);
 // The narrow pilot, not the wider toothed head, enters the guide hole.
 const keyPilot=add('chuck-key',new THREE.CylinderGeometry(.035,.035,.32,16),mats.steel,keyPinion);keyPilot.position.y=.14;
 const keyShaft=add('chuck-key',new THREE.CylinderGeometry(.035,.035,.42,16),mats.steel,keyPinion);keyShaft.position.y=.55;box('chuck-key',.36,.055,.055,mats.steel,0,.79,0,keyPinion);
 const cord=add('power-cord',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-1.7,-2.12,0),new THREE.Vector3(-2.1,-2.45,0),new THREE.Vector3(-2.8,-2.42,.1),new THREE.Vector3(-3.2,-2.2,.2)]),32,.075,10,false),mats.dark);
 box('power-cord',.32,.18,.20,mats.dark,-3.3,-2.16,.2);
 const cordMarker=new THREE.Object3D();cordMarker.position.set(-2.8,-2.42,.1);world.add(cordMarker);markers['power-cord']=cordMarker;
 for(let i=0;i<6;i++)cylinder('housing-screw',.045,.045,.11,mats.gold,-2.3+(i%3)*1.35,i<3?.48:-.27,.33);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.ShadowMaterial({opacity:.16}));ground.rotation.x=-Math.PI/2;ground.position.y=-2.6;ground.receiveShadow=true;scene.add(ground);
 function applyTheme(){const dark=document.documentElement.dataset.theme==='dark';hemi.intensity=dark?2.5:2;light.intensity=dark?3:2.4;ground.material.opacity=dark?.38:.16}
 applyTheme();window.addEventListener('atlas-theme-change',applyTheme);
 let expanded=false,opening=0,grip=0,motion=initialElectricState(),last=performance.now();
 const selection=createSelectionController({meshes:selectable,camera,controls,childrenOf:id=>get('parts',id).childPartIds||[]});
 function select(id){selection.select(id)}
 function applyGrip(value){grip=Math.max(0,Math.min(1,value));const mesh=chuckGearState(grip);keyPinion.rotation.y=mesh.keyAngle;chuckRing.rotation.x=mesh.ringAngle;for(const jaw of jaws){const {x,r}=chuckJawState(grip);const a=jaw.userData.angle;jaw.position.x=x;jaw.position.y=Math.cos(a)*r;jaw.position.z=Math.sin(a)*r;jaw.rotation.x=a}}
 applyGrip(0);
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null,hovered=null;
 function hitPart(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const available=clickable.filter(m=>key.visible||m.userData.part!=='chuck-key');const targets=selection.selected?available.filter(m=>!['housing-left','housing-right'].includes(m.userData.part)||selection.selectedIds.has(m.userData.part)):available;return ray.intersectObjects(targets,false)[0]?.object.userData.part||null}
 function setHover(id){if(id===hovered)return;hovered=id;onHover(id)}
 renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];setHover(null)});
 renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||down)return;setHover(hitPart(e))});
 renderer.domElement.addEventListener('pointerleave',()=>{down=null;setHover(null)});
 renderer.domElement.addEventListener('pointercancel',()=>{down=null;setHover(null)});
 renderer.domElement.addEventListener('pointerup',e=>{if(!down)return;const moved=Math.hypot(e.clientX-down[0],e.clientY-down[1])>5;down=null;if(!moved)onSelect(hitPart(e))});
 const observer=new ResizeObserver(()=>{let w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()});observer.observe(viewport);
 function render(now){requestAnimationFrame(render);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;opening+=(Number(expanded)-opening)*Math.min(1,dt*5);left.position.z=-.32-opening*1.05;right.position.z=.05+opening*1.3;right.position.y=-opening*.55;mats.shell.transparent=opening>.01;mats.shell.opacity=1-opening*.78;mats.shell.depthWrite=opening<.01;motion=electricAdvance(motion,dt);const state=trainState(motion.inputAngle);key.position.y=chuck.position.y+.4*(1-motion.keyInsertion);key.visible=motion.phase!=='run';rotating.rotation.x=state.motor;fan.rotation.x=state.motor;pinion1.rotation.x=state.pinion1;gear1.rotation.x=state.gear1;pinion2.rotation.x=state.pinion2;gear2.rotation.x=state.gear2;chuck.rotation.x=state.output;trigger.rotation.z=.13-motion.speed*.16;onState({...motion,keyInChuck:hasAncestor(key,chuck)});selection.update(now);controls.update();renderer.render(scene,camera);const points={};for(const [id,obj] of Object.entries(markers)){const point=new THREE.Vector3();obj.getWorldPosition(point);point.project(camera);points[id]={x:(point.x+1)*viewport.clientWidth/2,y:(1-point.y)*viewport.clientHeight/2}}onMarkers(points,viewport.clientWidth,viewport.clientHeight)}
 requestAnimationFrame(render);
 return {select,hover:id=>selection.hover(id),explode:value=>{expanded=value},inspectKeyView:()=>{controls.minDistance=1;camera.position.set(3.2,1.6,4);controls.target.set(1.55,.2,0);controls.update()},resetView:()=>selection.returnTo(new THREE.Vector3(3,3,14),new THREE.Vector3(0,.2,0)),setCalloutMode:all=>{camera.fov=all?58:35;camera.updateProjectionMatrix()},setSpeed:value=>{motion=electricSetSpeed(motion,value)},toggleKey:()=>{motion=electricToggleKey(motion)},setGrip:value=>{applyGrip(electricSetGrip(motion,value))},state:()=>({...motion,grip,keyInChuck:hasAncestor(key,chuck),guideInChuck:hasAncestor(keyGuide,chuck),guideRadialOffset:keyGuide.position.y})};
}
