import test from 'node:test';import assert from 'node:assert/strict';import * as Three from '../video/electric-drill/assets/vendor/three.module.js';import {createBoxFurnaceModel} from '../dist/models/box-furnace-core.js';import {FURNACE as f} from '../dist/models/box-furnace-kinematics.js';
class E{constructor(){this.style={};this.dataset={};this.children=[];this.clientWidth=1100;this.clientHeight=620;this.width=512;this.height=192}append(...x){this.children.push(...x)}appendChild(x){this.append(x)}addEventListener(){}removeEventListener(){}setAttribute(){}removeAttribute(){}remove(){}getContext(){return {fillRect(){},fillText(){},fillStyle:'',font:''}}getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}}
class R{constructor(){this.domElement=new E()}setPixelRatio(){}setSize(){}render(){}dispose(){}}class C{constructor(){this.target=new Three.Vector3();this.minDistance=0;this.maxDistance=30}update(){}dispose(){}}class O{observe(){}disconnect(){}}
function sel(){return {selected:null,select(id){this.selected=id},hover(){},update(){},returnTo(){}}}function globals(){const keys=['document','window','devicePixelRatio','ResizeObserver','requestAnimationFrame'],saved=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));Object.defineProperties(globalThis,{document:{value:{addEventListener(){},removeEventListener(){},createElement(){return new E()}},configurable:true},window:{value:{},configurable:true},devicePixelRatio:{value:1,configurable:true},ResizeObserver:{value:O,configurable:true},requestAnimationFrame:{value:()=>0,configurable:true}});return()=>{for(const k of keys){const v=saved.get(k);if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}}}
const overlap=(a,b)=>a.min.every((x,i)=>x<b.max[i]-1e-5&&b.min[i]<a.max[i]-1e-5);
test('actual furnace door, lining, frame and workpiece remain clear at sampled positions',()=>{const restore=globals();let model;try{
 model=createBoxFurnaceModel({THREE:{...Three,WebGLRenderer:R},OrbitControls:C,createSelectionController:sel,viewport:new E()});let checks=0;
 for(let i=0;i<=600;i++){
  model.inspectDemo(f.end*i/600);const all=model.bounds().filter(v=>v.visible),work=all.find(v=>v.name==='furnace-workpiece-prop');assert.ok(work);
  const doors=all.filter(v=>['bf-door-shell','bf-door-lining'].includes(v.id)),fixed=all.filter(v=>['bf-shell','bf-insulation','bf-refractory','bf-hearth','bf-rails','bf-crossbeam','bf-hoist','bf-cabinet','bf-controller','bf-contactor'].includes(v.id));
  for(const part of [...doors,...fixed]){checks++;assert.ok(!overlap(work,part),`work intersects ${part.instance} at step ${i}`)}
  const tongs=all.filter(v=>v.name==='furnace-tong-prop');
  for(const tong of tongs){for(const part of [...doors,...fixed]){checks++;assert.ok(!overlap(tong,part),`tongs intersect ${part.instance} at step ${i}`)}
   // The quench tank is hollow: for an overlapping height, all bounds corners must stay entirely inside or outside its cylindrical wall.
   if(tong.max[1]>f.tankBottom&&tong.min[1]<f.tankTop){const corners=[tong.min[0],tong.max[0]].flatMap(x=>[tong.min[2],tong.max[2]].map(z=>Math.hypot(x-f.tankX,z-f.tankZ)));assert.ok(Math.max(...corners)<.54 || Math.min(...corners)>.54,`tongs cross tank wall at step ${i}`)}
  }
  for(const d of doors)for(const part of fixed){checks++;assert.ok(!overlap(d,part),`door ${d.instance} intersects ${part.instance} at step ${i}`)}
  const s=model.state();if(s.door>1e-6)assert.equal(s.heater,false);assert.ok(Math.abs(s.doorPosition-s.door*f.doorTravel)<1e-8);
 }
 assert.ok(checks>50000,`only ${checks} checks`);
 }finally{model?.dispose();restore()}});
test('door interlock is fail-safe and manual reopening does not restart heating',()=>{const restore=globals();let model;try{
 model=createBoxFurnaceModel({THREE:{...Three,WebGLRenderer:R},OrbitControls:C,createSelectionController:sel,viewport:new E()});
 model.setHeat(true);assert.equal(model.state().heater,true);model.setDoor(.1);assert.equal(model.state().heater,false);assert.throws(()=>model.setHeat(true),/炉门未关/);model.setDoor(0);assert.equal(model.state().heater,false);model.setHeat(true);assert.equal(model.state().heater,true);
 }finally{model?.dispose();restore()}});


test('rear layer openings and independently selectable element counts match actual geometry',()=>{const restore=globals();let model;try{
 model=createBoxFurnaceModel({THREE:{...Three,WebGLRenderer:R},OrbitControls:C,createSelectionController:sel,viewport:new E()});
 const bores=model.inspectSensorBores();assert.equal(bores.length,3);for(const b of bores){assert.equal(b.hole,0,b.instance);assert.ok(b.solid>0,b.instance)}
 const instances=id=>new Set(model.visuals().filter(v=>v.id===id).map(v=>v.instance));assert.equal(instances('bf-heater').size,8);assert.equal(instances('bf-wiring').size,4);assert.equal(instances('bf-rails').size,2);
 }finally{model?.dispose();restore()}});

test('closed solid door overlaps the furnace aperture on all four sides and beam supports hoist and rails',()=>{const restore=globals();let model;try{
 model=createBoxFurnaceModel({THREE:{...Three,WebGLRenderer:R},OrbitControls:C,createSelectionController:sel,viewport:new E()});model.inspectDoor(0);const all=model.bounds(),shell=all.filter(x=>x.id==='bf-door-shell'&&x.instance.startsWith('bf-door-shell:'));assert.equal(shell.length,2);const left=shell.find(x=>x.max[0]<=1e-7),right=shell.find(x=>x.min[0]>=-1e-7);assert.ok(left&&right);const get=i=>all.find(x=>x.instance===i);const opening={left:get('bf-shell:-1').max[0],right:get('bf-shell:1').min[0],bottom:get('bf-shell:bottom').max[1],top:get('bf-shell:top').min[1]};assert.ok(left.min[0]<opening.left&&right.max[0]>opening.right);for(const x of shell){assert.ok(x.min[1]<opening.bottom&&x.max[1]>opening.top)}assert.ok(left.max[0]>=right.min[0]-1e-7);
 const beam=all.find(x=>x.id==='bf-crossbeam'),rails=all.filter(x=>x.id==='bf-rails'),hoist=all.find(x=>x.id==='bf-hoist');assert.ok(beam&&rails.length===2&&hoist);for(const rail of rails){assert.ok(rail.max[1]>=beam.min[1]-.01&&rail.max[0]>=beam.min[0]&&rail.min[0]<=beam.max[0]);}assert.ok(Math.abs(hoist.min[1]-beam.max[1])<1e-6,'hoist rests on beam');
 }finally{model?.dispose();restore()}});

test('heating elements glow only while the interlock requests heat',()=>{const restore=globals();let model;try{
 model=createBoxFurnaceModel({THREE:{...Three,WebGLRenderer:R},OrbitControls:C,createSelectionController:sel,viewport:new E()});for(const [time,glow] of [[6,true],[9.5,false],[15,false]]){model.inspectDemo(time);const h=model.inspectHeaters();assert.equal(h.length,8);for(const a of h){assert.equal(a.glowing,glow);assert.equal(a.color,glow?0xe86b20:0x695b52)}}
 }finally{model?.dispose();restore()}});
