// Exercise the very same THREE scene used by the page, with only WebGL and
// controls replaced by inert adapters. No GPU, network, or browser is needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as RealThree from '../video/electric-drill/assets/vendor/three.module.js';
import {createLatheModel} from '../dist/models/manual-lathe-core.js';
import {LATHE,LATHE_APRON,latheBeltDimensions,latheBeltPoint} from '../dist/models/lathe-kinematics.js';
class Element {
 constructor(){this.style={};this.dataset={};this.children=[];this.clientWidth=1100;this.clientHeight=620;this.textContent=''}
 append(...items){this.children.push(...items)} appendChild(item){this.append(item)} replaceChildren(){this.children=[]}
 addEventListener(){} removeEventListener(){} setAttribute(){} removeAttribute(){} remove(){}
 getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}
}
class Renderer {constructor(){this.domElement=new Element()}setPixelRatio(){}setSize(){}render(){}dispose(){}}
class Controls {constructor(){this.target=new RealThree.Vector3();this.minDistance=0;this.maxDistance=30}update(){}dispose(){}}
class Observer {observe(){}disconnect(){}}
function selection(){return {selected:null,select(id){this.selected=id},hover(){},update(){}}}
function fakeGlobals(){
 const keys=['document','window','devicePixelRatio','ResizeObserver','requestAnimationFrame'],saved=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 Object.defineProperties(globalThis,{document:{value:{createElementNS:()=>new Element(),addEventListener(){},removeEventListener(){}},configurable:true},window:{value:{},configurable:true},devicePixelRatio:{value:1,configurable:true},ResizeObserver:{value:Observer,configurable:true},requestAnimationFrame:{value:()=>0,configurable:true}});
 return ()=>{for(const key of keys){const old=saved.get(key);if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]}};
}
const moving=new Set(['saddle','apron','cross-slide','compound-slide','toolpost','tool-prop','half-nut','nut-lever']);
const fixed=new Set(['bed','headstock','tailstock','electrical-cabinet','operator-box','feed-gearbox','lead-core','lead-thread','feed-rod','workpiece-prop','tail-quill','tail-centre','tail-screw-core','tail-screw-thread','tail-wheel','tail-wheel-spoke','tail-wheel-handle','bed-support','guide','lead-bearing','lead-shaft-extension','main-motor','motor-pulley','counter-pulley','motor-output','counter-shaft','v-belt','head-driver','head-driven','transfer-gear','change-shaft','change-driver','change-driven','spindle','chuck-body','chuck-face','chuck-jaw','chuck-pinion','chuck-scroll-plate','chuck-scroll-gear']);
const tailParts=new Set(['tailstock','tail-quill','tail-centre','tail-screw-core','tail-screw-thread','tail-wheel','tail-wheel-spoke','tail-wheel-handle']);
const intersects=(a,b)=>a.min.every((v,i)=>v<b.max[i]-1e-5&&b.min[i]<a.max[i]-1e-5);
test('actual lathe THREE meshes: sampled carriage, tailstock, screw, nut and fixed parts clear one another',()=>{
 const restore=fakeGlobals();let model;
 try{
  model=createLatheModel({THREE:{...RealThree,WebGLRenderer:Renderer},OrbitControls:Controls,createSelectionController:selection,viewport:new Element(),calloutSvg:new Element()});
  const {min,max}=model.limits();let comparisons=0;
  const A=LATHE_APRON;for(const side of model.inspectApronBores()){assert.equal(side.lead,0,'lead opening blocked');assert.equal(side.feed,0,'feed opening blocked');assert.ok(side.solid>0,'end wall absent between bores')}assert.ok(A.leadHoleRadius>LATHE.screwThreadRadius+LATHE.screwThreadTubeRadius);assert.ok(A.feedHoleRadius>.035);assert.ok(A.windowHalfWidth>LATHE.nutLength/2);assert.ok(A.windowBottom<A.leadY-.14-.065&&A.windowTop>A.leadY+.14+.065);assert.ok(A.zBack>=.65&&A.shaftZ-.14>=A.zBack-1e-9&&A.shaftZ+.14<A.zFront-A.frontThickness);
  // The V belt is a physical tube. Check its entire path against real bed,
  // support and headstock panel boxes, and check the motor against those boxes.
  const initial=model.bounds(),panels=initial.filter(v=>['bed','bed-support','headstock'].includes(v.id)),motor=initial.find(v=>v.id==='main-motor'),belt=latheBeltDimensions();
  for(const panel of panels)assert.ok(!intersects(motor,panel),'main motor intersects a casing panel');
  for(let i=0;i<6000;i++){const p=latheBeltPoint(i*belt.total/6000);for(const box of panels){const distance=Math.hypot(...[p.x,p.y,p.z].map((v,j)=>Math.max(box.min[j]-v,0,v-box.max[j])));assert.ok(distance>=.025-1e-6,`V belt intersects ${box.id} at sample ${i}`)}}
  // The moving components travel linearly in X; sample both limits and the
  // interior. Tail travel, nut state, spindle and jaws are independent axes.
  for(let i=0;i<=60;i++)for(const ext of [0,20,40])for(const closed of [false,true])for(const angle of [0,Math.PI/4,Math.PI/2,3*Math.PI/4,Math.PI,5*Math.PI/4,3*Math.PI/2,7*Math.PI/4])for(const grip of [0,4*Math.PI])for(const tailPosition of [0,35,70])for(const section of [false,true]){
   const x=min+(max-min)*i/60;model.setTailCut(section);model.inspectPose(x,ext,closed,angle,grip,tailPosition);const items=model.bounds(),M=items.filter(v=>moving.has(v.id)&&v.visible),F=items.filter(v=>fixed.has(v.id)&&v.visible);
   const contact=model.inspectCutter(angle);assert.ok(Math.abs(contact.tip[0]-contact.trace[0])<1e-7);assert.ok(Math.abs(contact.tip[1]-contact.trace[1])<1e-7);assert.ok(Math.abs((contact.trace[2]-contact.tip[2])-.002)<1e-7);
   assert.ok(items.some(v=>v.id==='operator-box'),'operator box is present');assert.ok(items.some(v=>v.id==='electrical-cabinet'),'electrical cabinet is present');
   const tool=items.find(v=>v.name==='tool-cutter-tip'),stock=items.find(v=>v.id==='workpiece-prop'),tip=items.find(v=>v.id==='tail-centre');assert.ok(tip.min[0]>=stock.max[0]-1e-5,`tail centre overpenetrates stock at ${tailPosition}/${ext}`);
   if(tool.min[0]<stock.max[0]&&stock.min[0]<tool.max[0]){const dy=Math.max(tool.min[1]-1.3,0,1.3-tool.max[1]),dz=Math.max(tool.min[2],0,-tool.max[2]),depth=Math.max(0,.15-Math.hypot(dy,dz));assert.ok(depth<=.00501,`tool overpenetrates at ${x}: ${depth}`)}
   for(const a of M)for(const b of F){if(a.id==='half-nut'&&['lead-core','lead-thread'].includes(b.id))continue;if(a.name==='apron-end-wall'&&['lead-core','lead-thread','lead-rotation-mark','feed-rod'].includes(b.id))continue;if(a.id==='tool-prop'&&b.id==='workpiece-prop')continue;comparisons++;assert.ok(!intersects(a,b),`${a.id} intersects ${b.id} at x=${x}, extension=${ext}, closed=${closed}, angle=${angle}, grip=${grip}`)}
   const T=items.filter(v=>tailParts.has(v.id)&&v.visible),S=F.filter(v=>!tailParts.has(v.id));for(const a of T)for(const b of S){if(a.id==='tail-centre'&&b.id==='workpiece-prop')continue;comparisons++;assert.ok(!intersects(a,b),`${a.id} intersects ${b.id} at tail position=${tailPosition}, extension=${ext}, angle=${angle}`)}
  }
  assert.ok(comparisons>20000000,`only ${comparisons} pairs checked`);
  for(let i=0;i<=80;i++){
   for(const c of model.inspectChuckContacts(4*Math.PI*i/80))assert.ok(c.distance<1e-7,`scroll contact separates by ${c.distance}`);
   if(i%4===0)for(const part of model.inspectChuckEnvelope()){assert.ok(part.r<=.405+1e-5,`${part.id} protrudes radially`);assert.ok(part.min>=-.32-1e-5&&part.max<=.32+1e-5,`${part.id} protrudes axially`)}
  }
  for(const angle of [0,Math.PI/4,Math.PI/2,Math.PI]){model.inspectPose(0,0,false,angle,0,0);const all=model.bounds(),housing=all.find(v=>v.id==='chuck-body'&&v.visible);for(const wall of all.filter(v=>v.id==='headstock'))assert.ok(!intersects(housing,wall),'chuck housing enters headstock')}
 }finally{model?.dispose();restore()}
});
