// The website's pitch geometry and phase equations drive this local 3D view.
import * as THREE from '../assets/vendor/three.module.js';
import {TRAIN,gearOutline,trainState,trainCenterDistance} from '../../../dist/models/gear-geometry.js';
window.createAtlasDriveView=function(canvas,labels){
 const scene=new THREE.Scene(),renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.setSize(1500,720,false);renderer.setClearColor(0,0);
 const camera=new THREE.OrthographicCamera(-2.38,2.38,1.1424,-1.1424,.1,40),target=new THREE.Vector3(-.15,.22,0);
 scene.add(new THREE.HemisphereLight(0xffffff,0x89968a,2));const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(-1,4,6);scene.add(light);
 const steel=new THREE.MeshToonMaterial({color:0x84918b}),dark=new THREE.MeshToonMaterial({color:0x46514b}),motor=new THREE.MeshToonMaterial({color:0x9baba1}),copper=new THREE.MeshToonMaterial({color:0xb87546}),orange=new THREE.MeshToonMaterial({color:0xd96c00});
 const mesh=(g,m,p=scene)=>{const o=new THREE.Mesh(g,m);p.add(o);return o};
 const cylinder=(p,r,len,m,x,y,z)=>{let o=mesh(new THREE.CylinderGeometry(r,r,len,32),m,p);o.rotation.z=Math.PI/2;o.position.set(x,y,z);return o};
 const bar=(p,w,h,d,m,x,y,z)=>{let o=mesh(new THREE.BoxGeometry(w,h,d),m,p);o.position.set(x,y,z);return o};
 const rotor=new THREE.Group();rotor.position.set(-.95,.1,0);scene.add(rotor);
 cylinder(rotor,.32,1.13,motor,0,0,0);
 for(let i=0;i<8;i++){let a=i*Math.PI/4,o=bar(rotor,.9,.06,.06,copper,0,Math.cos(a)*.30,Math.sin(a)*.30);o.rotation.x=a}
 cylinder(rotor,.23,.25,copper,-.72,0,0);
 const fan=new THREE.Group();fan.position.set(-1.9,.1,0);scene.add(fan);cylinder(fan,.23,.12,dark,0,0,0);
 for(let i=0;i<5;i++){let a=i*Math.PI*2/5,o=bar(fan,.08,.22,.09,dark,0,Math.cos(a)*.25,Math.sin(a)*.25);o.rotation.x=a}
 const mainY=.1,midY=mainY+trainCenterDistance(),groups=[];
 for(const [x,y] of [[.14,mainY],[.14,midY],[.42,midY],[.42,mainY]]){const g=new THREE.Group();g.position.set(x,y,0);scene.add(g);groups.push(g)}
 for(let i=0;i<4;i++){
  const teeth=TRAIN.teeth[i],points=gearOutline(teeth),shape=new THREE.Shape();shape.moveTo(...points[0]);for(const p of points.slice(1))shape.lineTo(...p);shape.closePath();
  const g=new THREE.ExtrudeGeometry(shape,{depth:.075,steps:1,bevelEnabled:false,curveSegments:2});g.rotateY(Math.PI/2);g.translate(-.0375,0,0);mesh(g,steel,groups[i]);
  for(const side of [-1,1]){const dot=mesh(new THREE.SphereGeometry(.018,12,8),orange,groups[i]);dot.position.set(side*.048,teeth*TRAIN.module*.33,0)}
 }
 cylinder(scene,.028,.42,dark,.28,midY,0);cylinder(scene,.034,.56,dark,-.14,mainY,0);cylinder(scene,.045,1.24,steel,1.02,mainY,0);
 cylinder(scene,.1,.10,dark,.57,mainY,0);cylinder(scene,.1,.10,dark,1.35,mainY,0);
 const chuck=new THREE.Group();chuck.position.set(1.78,mainY,0);scene.add(chuck);cylinder(chuck,.31,.8,steel,0,0,0);cylinder(chuck,.055,.55,dark,.64,0,0);
 for(let i=0;i<3;i++){let a=i*2*Math.PI/3,o=bar(chuck,.42,.10,.10,dark,.49,Math.cos(a)*.14,Math.sin(a)*.14);o.rotation.x=a}
 const anchors={motor:new THREE.Vector3(-1.05,.1,0),middle:new THREE.Vector3(.28,midY,0),spindle:new THREE.Vector3(1.04,mainY,0)};
 function draw(elapsed){
  const t=Math.max(0,Math.min(6,elapsed)),u=t/6,eased=u*u*(3-2*u),angle=eased*6*2*Math.PI/2.5,state=trainState(angle);
  rotor.rotation.x=state.motor;fan.rotation.x=state.motor;
  for(const [o,v] of groups.map((g,i)=>[g,[state.pinion1,state.gear1,state.pinion2,state.gear2][i]]))o.rotation.x=v;
  chuck.rotation.x=state.output;
  const orbit=.90+.20*eased;camera.position.set(7.2*Math.sin(orbit),3.0,7.2*Math.cos(orbit));camera.lookAt(target);camera.updateMatrixWorld();
  renderer.render(scene,camera);
  const offsets={motor:[-115,70],middle:[-50,-150],spindle:[10,70]};
  for(const [name,point] of Object.entries(anchors)){const p=point.clone().project(camera),e=labels[name];if(e){e.style.left=((p.x+1)*750+offsets[name][0])+'px';e.style.top=((1-p.y)*360+offsets[name][1])+'px'}}
 }
 draw(0);return {draw};
};
