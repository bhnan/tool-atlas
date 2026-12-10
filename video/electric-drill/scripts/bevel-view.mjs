// This local, seek-driven inset uses the same bevel mesh and phase functions as
// the live website. No RAF, clocks or randomness: GSAP supplies exact progress.
import * as THREE from '../assets/vendor/three.module.js';
import {bevelGeometry} from '../../../dist/models/bevel-geometry.js';
import {CHUCK,chuckGearState,chuckJawState} from '../../../dist/models/gear-geometry.js';

window.createAtlasBevelView=function(canvas){
 const scene=new THREE.Scene();
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.setSize(1300,650,false);
 renderer.setClearColor(0x000000,0);
 const camera=new THREE.OrthographicCamera(-1.58,1.58,.79,-.79,.1,30);
 camera.position.set(2.15,1.85,3.5);camera.lookAt(.43,.30,0);
 scene.add(new THREE.HemisphereLight(0xffffff,0x89968a,2.1));
 const light=new THREE.DirectionalLight(0xffffff,2.4);light.position.set(-1,3,5);scene.add(light);
 const steel=new THREE.MeshToonMaterial({color:0x84918b});
 const lightSteel=new THREE.MeshToonMaterial({color:0xa4b1a8});
 const dark=new THREE.MeshToonMaterial({color:0x46514b});
 const white=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});
 const mk=(geo,mat,parent=scene)=>{let o=new THREE.Mesh(geo,mat);parent.add(o);return o};
 function cyl(parent,r,len,material,x,y,z){let o=mk(new THREE.CylinderGeometry(r,r,len,40),material,parent);o.rotation.z=-Math.PI/2;o.position.set(x,y,z);return o}
 function bevel(teeth,mate,orientation,parent,material){
  let g=bevelGeometry(teeth,mate,CHUCK.module,CHUCK.faceWidth),geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(g.vertices,3));geo.setIndex(g.indices);geo.computeVertexNormals();
  if(orientation==='x')geo.rotateY(Math.PI/2);else geo.rotateX(-Math.PI/2);
  mk(geo,material,parent);
 }
 // Ring/key share pitch cone apex at origin, as in the live model. The two
 // axes are perpendicular; angular state and 24:12 tooth ratio are shared.
 let ring=new THREE.Group();scene.add(ring);bevel(CHUCK.ringTeeth,CHUCK.keyTeeth,'x',ring,steel);
 let key=new THREE.Group();scene.add(key);bevel(CHUCK.keyTeeth,CHUCK.ringTeeth,'y',key,lightSteel);
 let pilot=mk(new THREE.CylinderGeometry(.035,.035,.32,24),lightSteel,key);pilot.position.y=.14;
 let shaft=mk(new THREE.CylinderGeometry(.035,.035,.48,24),lightSteel,key);shaft.position.y=.56;
 let handle=mk(new THREE.BoxGeometry(.40,.06,.06),lightSteel,key);handle.position.y=.82;
 // Body starts behind bevel teeth. Thin white rim keeps the textbook-sticker style.
 const bodyMat=new THREE.MeshToonMaterial({color:0x84918b,transparent:true,opacity:.43,depthWrite:false});
 const body=cyl(scene,.31,.80,bodyMat,.45,0,0);
 for(const x of [.05,.85]){const pts=[];for(let k=0;k<64;k++){const a=2*Math.PI*k/64;pts.push(new THREE.Vector3(x,.31*Math.cos(a),.31*Math.sin(a)))}scene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xffffff})))}
 // Same guide geometry as the website: annular socket with a hole for the
 // radial key shaft, joined to the outside of the chuck body.
 const support=mk(new THREE.BoxGeometry(.32,.06,.10),steel);support.position.set(.16,.20,0);
 const guide=mk(new THREE.TorusGeometry(.075,.025,12,32),steel);guide.rotation.x=Math.PI/2;guide.position.set(0,.20,0);
 // Drill bit prop. Three separate jaws slide radially inward in exact lockstep.
 cyl(scene,.055,1.05,dark,1.29,0,0);
 let jaws=[];
 for(let i=0;i<3;i++){let frame=new THREE.Group();scene.add(frame);frame.rotation.x=i*2*Math.PI/3;
  let jaw=mk(new THREE.BoxGeometry(.30,.11,.11),dark,frame);jaw.position.x=.94;jaws.push(jaw);
 }
 function draw(insert,grip){
  const s=chuckGearState(grip);key.position.y=(1-insert)*.55;key.rotation.y=s.keyAngle;ring.rotation.x=s.ringAngle;
  const jawState=chuckJawState(grip);jaws.forEach(j=>{j.position.x=jawState.x-CHUCK.apexOffsetX;j.position.y=jawState.r});renderer.render(scene,camera);
 }
 draw(0,0);return {draw};
};
