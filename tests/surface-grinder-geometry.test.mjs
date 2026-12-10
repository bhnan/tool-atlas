import test from 'node:test';import assert from 'node:assert/strict';import * as Three from '../video/electric-drill/assets/vendor/three.module.js';import {createSurfaceGrinderModel} from '../dist/models/surface-grinder-core.js';import {GRINDER as G,grinderRod,crossFeedAngle,verticalFeedAngle} from '../dist/models/surface-grinder-kinematics.js';
class E{constructor(){this.style={};this.dataset={};this.children=[];this.clientWidth=1100;this.clientHeight=620}append(...x){this.children.push(...x)}appendChild(x){this.append(x)}addEventListener(){}removeEventListener(){}setAttribute(){}removeAttribute(){}remove(){}getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}}
class R{constructor(){this.domElement=new E()}setPixelRatio(){}setSize(){}render(){}dispose(){}}class C{constructor(){this.target=new Three.Vector3();this.minDistance=0;this.maxDistance=30}update(){}dispose(){}}class O{observe(){}disconnect(){}}
function sel(){return {selected:null,select(id){this.selected=id},hover(){},update(){}}}function globals(){const keys=['document','window','devicePixelRatio','ResizeObserver','requestAnimationFrame'],saved=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));Object.defineProperties(globalThis,{document:{value:{addEventListener(){},removeEventListener(){}},configurable:true},window:{value:{},configurable:true},devicePixelRatio:{value:1,configurable:true},ResizeObserver:{value:O,configurable:true},requestAnimationFrame:{value:()=>0,configurable:true}});return()=>{for(const k of keys){const v=saved.get(k);if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}}}
const overlap=(a,b)=>a.min.every((x,i)=>x<b.max[i]-1e-5&&b.min[i]<a.max[i]-1e-5);
const fixed=new Set(['sg-bed','sg-column','sg-cabinet','sg-hydraulic-unit','sg-chuck-control']);
const table=new Set(['sg-saddle','sg-table','sg-cylinder','sg-piston-rod','sg-dogs','sg-reverser','sg-valve','sg-chuck']);
const head=new Set(['sg-wheel-head','sg-spindle-motor','sg-spindle','sg-bearings','sg-flanges','sg-guard']);
function isTable(v){return table.has(v.id)||(v.id==='sg-ways'&&v.instance.startsWith('sg-ways:table'))||(v.id==='sg-feed-nut'&&v.instance.endsWith(':cross'))||v.name==='workpiece-prop'}
function isHead(v){return head.has(v.id)||(v.id==='sg-feed-nut'&&v.instance.endsWith(':vertical'))||v.name==='grinding-wheel-prop'}
test('actual grinder meshes: carriage, cabinet, work and wheel clear throughout sampled travel',()=>{const restore=globals();let model;try{model=createSurfaceGrinderModel({THREE:{...Three,WebGLRenderer:R},OrbitControls:C,createSelectionController:sel,viewport:new E()});let n=0;
 for(let i=0;i<=16;i++)for(let j=0;j<=8;j++)for(let k=0;k<=4;k++)for(const angle of [0,Math.PI/4,Math.PI/2]){const x=-G.tableHalfStroke+2*G.tableHalfStroke*i/16,z=G.crossMin+(G.crossMax-G.crossMin)*j/8,y=G.verticalMax*k/4;model.inspectPose(x,z,y,true,angle);const all=model.bounds(),M=all.filter(v=>v.visible&&isTable(v)),H=all.filter(v=>v.visible&&isHead(v)),F=all.filter(v=>v.visible&&fixed.has(v.id));const work=all.find(v=>v.name==='workpiece-prop'),wheel=all.find(v=>v.name==='grinding-wheel-prop');assert.ok(wheel.min[1]>=work.max[1]-1e-5,'wheel enters workpiece beyond contact');
 for(const a of [...M,...H])for(const b of F){n++;assert.ok(!overlap(a,b),`${a.id}/${a.instance} intersects ${b.id} at ${x},${z},${y}`)}
 for(const a of H)for(const b of M){if(a.name==='grinding-wheel-prop'&&b.name==='workpiece-prop')continue;n++;assert.ok(!overlap(a,b),`${a.id}/${a.instance} intersects ${b.id}/${b.instance} at ${x},${z},${y}`)}
 const state=model.state(),rod=grinderRod(x);assert.ok(Math.abs(state.rod.end-rod.end)<1e-9);assert.ok(Math.abs(state.crossAngle-crossFeedAngle(z))<1e-9);assert.ok(Math.abs(state.verticalAngle-verticalFeedAngle(y))<1e-9);
 }assert.ok(n>300000,`only ${n} comparisons`)}finally{model?.dispose();restore()}});

test('real dog blocks contact the reversing lever at the travel limits',()=>{
 const restore=globals();let model;
 try{
  model=createSurfaceGrinderModel({THREE:{...Three,WebGLRenderer:R},OrbitControls:C,createSelectionController:sel,viewport:new E()});
  for(const [x,dogId,side] of [[-G.tableHalfStroke,'sg-dogs:1','right'],[G.tableHalfStroke,'sg-dogs:0','left']]){
   model.inspectPose(x,G.crossMin,0);const all=model.bounds(),dog=all.find(v=>v.instance===dogId),lever=all.find(v=>v.id==='sg-reverser');
   assert.ok(dog&&lever);const gap=side==='right'?dog.min[0]-lever.max[0]:lever.min[0]-dog.max[0];
   assert.ok(Math.abs(gap)<1e-8,`dog ${dogId} is ${gap} away from lever`);
   assert.ok(dog.min[1]<lever.max[1]&&lever.min[1]<dog.max[1]);
   assert.ok(dog.min[2]<lever.max[2]&&lever.min[2]<dog.max[2]);
  }
 }finally{model?.dispose();restore()}
});

test('actual ratchet, pawl and valve meshes follow the reversal state',()=>{
 const restore=globals();let model;
 try{
  model=createSurfaceGrinderModel({THREE:{...Three,WebGLRenderer:R},OrbitControls:C,createSelectionController:sel,viewport:new E()});
  const period=G.traverseSeconds+G.dwellSeconds;
  for(let i=0;i<8;i++){
   const t=i*period+G.traverseSeconds;
   model.inspectDemo(t);const start=model.state();
   model.inspectDemo(t+G.dwellSeconds/2);const middle=model.state();
   model.inspectDemo(t+G.dwellSeconds*.999);const end=model.state();
   assert.ok(Math.abs((end.crossAngle-start.crossAngle)+2*Math.PI/G.ratchetTeeth)<1e-3);
   assert.ok(Math.abs((end.pawl-start.pawl)+2*Math.PI/G.ratchetTeeth)<1e-3);
   assert.ok(Math.abs(middle.pawlLift)<1e-8);assert.ok(Math.abs(middle.lever)>.3);assert.ok(Math.abs(middle.valvePosition)>.09);
   model.inspectDemo((i+1)*period+.1);assert.ok(model.state().pawlLift>.03);
  }
 }finally{model?.dispose();restore()}
});

test('actual visible hoses terminate at the power unit, moving valve and cylinder',()=>{
 const restore=globals();let model;
 try{
  model=createSurfaceGrinderModel({THREE:{...Three,WebGLRenderer:R},OrbitControls:C,createSelectionController:sel,viewport:new E()});
  for(let i=0;i<=20;i++){
   const z=G.crossMin+(G.crossMax-G.crossMin)*i/20;model.inspectPose(0,z,0);
   const ends=model.state().hoseEndpoints,all=model.bounds();
   const valve=all.find(v=>v.id==='sg-valve'),cylinder=all.find(v=>v.id==='sg-cylinder');
   const close=(p,b)=>p.every((x,k)=>x>=b.min[k]-.03&&x<=b.max[k]+.03);
   assert.ok(close(ends[0][1],valve),'power-to-valve hose endpoint');for(const i of [1,2]){assert.ok(close(ends[i][0],valve),'valve-to-cylinder hose start');assert.ok(close(ends[i][1],cylinder),'valve-to-cylinder hose endpoint')};
  }
 }finally{model?.dispose();restore()}
});
