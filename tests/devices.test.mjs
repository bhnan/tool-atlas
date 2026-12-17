import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../video/electric-drill/assets/vendor/three.module.js';
import {graph,descendantParts,metrics,validateGraph,get} from '../dist/data/graph.js';
import {kit} from '../dist/models/device-kit.js';
import {pose,canStart} from '../dist/models/desktop.js';

async function setup(id){
 const scene=new T.Scene(),parts=descendantParts(id),k=kit(T,scene,parts),m=(await import('../dist/models/'+id+'.js')).build(k);
 m.tick(0);
 function act(name){const a=m.actions.find(x=>x[0]===name);assert(a,name);if(a[2]?.())return false;a[1]();return true}
 function boxes(){
  scene.updateMatrixWorld();
  const map=new Map();
  for(const o of k.meshes){
   let seen=true;for(let p=o;p;p=p.parent)if(!p.visible)seen=false;
   if(!seen)continue;
   const name=o.userData.part.split('-').slice(1).join('-');
   if(!map.has(name))map.set(name,[]);
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   map.get(name).push(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(-.002))
  }
  return map
 }
 function travel(sec,pairs,dt=1/30){
  for(let i=0;i<Math.ceil(sec/dt);i++){
   m.tick(dt);const b=boxes();
   for(const [aa,bb] of pairs)for(const a of aa.split(' '))for(const c of bb.split(' ')){
    for(const x of b.get(a)||[])for(const y of b.get(c)||[])assert(!x.intersectsBox(y),id+' '+a+' / '+c+' at '+i)
   }
  }
 }
 return {parts,m,k,act,travel,boxes}
}
for(const tool of graph.tools.filter(t=>t.lane==='计算与通信')){
 test(tool.id+' · references, physical meshes and provenance',async()=>{
  const {parts,k}=await setup(tool.id);
  assert.equal(tool.era,'现代');assert.equal(tool.from,null);assert.equal(metrics(tool.id).partTypes,parts.length);
  assert.deepEqual(new Set(k.meshes.map(x=>x.userData.part)),new Set(parts.map(p=>p.id)));
  for(const p of parts){assert.ok(p.icon.startsWith('it-')&&p.quantity>=1&&p.desc&&p.process);assert.match(tool.detailData.sources[p.source].url,/^https:/);for(const id of p.materialIds)assert(get('materials',id).license);for(const id of p.makerIds)assert(get('makers',id).source)}
  const data=structuredClone(graph);data.tools.find(x=>x.id===tool.id).detailData.partIds.push('missing');assert.throws(()=>validateGraph(data),/missing parts/);
 })
}
test('desktop · seat before locking, no power until finished',()=>{
 for(let i=0;i<1500;i++){
  const p=pose(i/100);
  if(p.ram>0&&p.ram<1)assert.equal(p.clips,1);
  if(p.cpu>0&&p.cpu<1)assert.equal(p.plate,1);
  if(p.flat>0)assert.equal(p.ssd,1);if(p.screw>0)assert.equal(p.flat,1);
  if(p.lock>0)assert.equal(p.gpu,1);if(p.panel>0)assert.deepEqual(p.cables,[1,1,1]);
  assert(!canStart({t:i/100,side:1,cover:1}))
 }
})
test('desktop · sampled world bounds during disassembly, insertion and closure',async()=>{
 const {act,travel}=await setup('desktop');assert(act('装机'));assert(!act('开机'));
 travel(18.1,[
  ['cpu plate lever','ram dram slot clip board psu case gpu-board'],
  ['ram dram','fin fan base plate socket board psu gpu-board'],
  ['ssd','ram dram pcie gpu-board sink board case psu'],
  ['gpu-board gpu sink gpu-fan','psu board ram dram ssd fan'],
  ['panel','ram dram fan gpu-board psu atx aux eps']
 ]);
 assert(act('开机'));assert(!act('拆开'));assert(!act('装机'))
})
import {bottom,keyState,angle} from '../dist/models/laptop.js';
test('laptop · limited hinge travel and key contacts',async()=>{
 const {m,travel}=await setup('laptop');const [,max,read,set]=m.sliders[0];
 for(let a=-1;a<=max+1;a++){
  set(a);assert.equal(read(),angle(a));travel(.02,[['display lid bezel','cap deck pad board cell base power']]);
 }
 assert.equal(keyState(1).gap,0);assert(keyState(0).gap>0);
 for(let i=0;i<=100;i++){const p=keyState(i/100);assert(Math.abs(.285*Math.sin(p.tilt)-p.h)<1e-8)}
})
test('laptop · unplug only after screws and bottom shell clear',async()=>{
 const {act,travel}=await setup('laptop');
 const pairs=[['base screw','cell board cpu ram wifi ssd speaker cap fan pipe port deck'],['battery','fan pipe base deck']];
 for(let i=0;i<=360;i++){let p=bottom(i/100);if(p.plug)assert.equal(p.cover,1);if(p.cover)assert.equal(p.bolt,1)}
 assert(act('拆底壳'));assert(!act('开机散热'));travel(3.7,pairs);assert(!act('开机散热'));assert(act('拆底壳'));travel(3.7,pairs);assert(act('开机散热'));assert(!act('拆底壳'))
})
import {stops,stripDown,stroke} from '../dist/models/smartphone.js';
test('phone · sequenced disassembly & reverse, world-space clearances',async()=>{
 const {act,travel,boxes}=await setup('smartphone');
 for(let i=0;i<=1500;i++){
  const a=Object.values(stripDown(i/100));for(let j=1;j<a.length;j++)if(a[j]>0)assert.equal(a[j-1],1)
 }
 const pairs=[
  ['back','bolt shield graphite cell strip frame flex battery board soc'],
  ['bolt','frame board battery cell flex lens'],['shield graphite','soc ram flash rf pm lens camera frame cell battery flex'],
  ['battery','frame shield flex soc ram'],['flex','frame cell board shield'],
  ['strip','frame usb speaker weight board spring'],
  ['cell','frame key sim board shield flex usb speaker'],
  ['board ram flash soc pm rf','frame gap sim key cell speaker weight usb']
 ];
 for(let i=1;i<stops.length;i++){
  assert(act('下一步'));assert(!act('下一步'));assert(!act('对焦'));assert(!act('来电振动'));
  travel(stops[i]-stops[i-1]+.04,pairs);
  if(i<4)assert(boxes().has('battery'));
  if(i<7)assert(boxes().has('cell'));
 }
 assert(!act('下一步'));assert(act('复位'));travel(15.1,pairs);assert(act('触摸'))
})
test('phone · powered focus travel, fixed vibration coil and return',async()=>{
 const {act,m,boxes,travel}=await setup('smartphone');assert(stroke(10)>stroke(100));
 const z=()=>boxes().get('lens')[0].max.z,rest=z();
 assert(act('对焦'));m.sliders[0][3](10);travel(1.1,[['sensor','winding'],['winding','magnet']]);assert(Math.abs(z()-rest-.09)<1e-5);
 assert(!act('拆机演示'));assert(act('对焦'));travel(1.1,[]);assert(Math.abs(z()-rest)<1e-5);
 assert(act('来电振动'));const before=boxes().get('stationary')[0];
 travel(.7,[['weight rotor','stationary cell usb frame']]);assert(before.equals(boxes().get('stationary')[0]));
 travel(3,[['weight rotor','stationary cell usb frame']]);assert.equal(m.sliders[0][4](),true)
})
test('laptop · flex through the coaxial sleeve stays connected at all angles',async()=>{
 const {k,m}=await setup('laptop');
 const lines=k.meshes.filter(o=>o.userData.part==='nb-flex').map(o=>[o,o.userData.line]);
 assert.equal(lines.length,2);
 for(let i=0;i<=135;i++){
  m.sliders[0][3](i);m.tick(.01);
  const [[a,l],[b,r]]=lines;
  assert(a.localToWorld(l.getPoint(1)).distanceTo(b.localToWorld(r.getPoint(0)))<1e-6);
  for(let j=0;j<=100;j++){
   const q=b.localToWorld(r.getPoint(j/100));
   if(q.x>=-2.50&&q.x<=-1.82)assert(Math.hypot(q.y-.328,q.z+1.76)+.029<=.064)
  }
 }
})
test('desktop · exploded and side panel disable assembly until settled',async()=>{
 const {act,travel}=await setup('desktop');
 assert(act('移开侧板'));assert(!act('拆开'));assert(!act('开机'));
 travel(1,[]);assert(!act('开机'));assert(act('移开侧板'));travel(1,[]);
 assert(act('拆开'));assert(!act('装机'));travel(2.4,[]);assert(!act('开机'));
 assert(act('拆开'));travel(2.4,[]);assert(act('开机'))
})
test('phone · touch requires glass contact and stops if disassembled',async()=>{
 const {m,k,act,travel}=await setup('smartphone');
 const panel=k.meshes.find(o=>o.userData.part==='ph-panel');
 const dark=panel.material.color.getHex();
 assert(m.tap('ph-glass'));assert(!act('下一步'));
 travel(1.8,[]);assert.equal(panel.material.color.getHex(),dark);
 travel(.4,[]);assert.notEqual(panel.material.color.getHex(),dark);
 travel(.5,[]);assert(act('下一步'));travel(2.1,[]);assert(!m.tap('ph-glass'))
})
test('desktop · side extraction, axial fans and clearance through the case in both directions',async()=>{
 const {boxes,k,m,act,parts}=await setup('desktop');
 const walls='case face panel io blank grille filter'.split(' ');
 const mobile=parts.map(p=>p.key).filter(id=>!walls.includes(id));
 const initial=boxes(),center=b=>b.getCenter(new T.Vector3());
 for(let pass=0;pass<2;pass++){
  assert(act('拆开'));
  for(let frame=0;frame<144;frame++){
   m.tick(1/60);
   const b=boxes();
   for(const id of mobile)for(const x of b.get(id)||[])for(const w of walls)
    for(const y of b.get(w)||[])assert(!x.intersectsBox(y),id+' / '+w+' frame '+frame);
   for(const id of ['cpu','base','fin','pipe','ssd','gpu-board','ram','psu','fan','case-fan','gpu-fan','psu-fan']){
    for(const [i,x] of b.get(id).entries()){
     const delta=center(x).sub(center(initial.get(id)[i]));
     if(id==='case-fan')assert(Math.hypot(delta.y,delta.z)<1e-6);
     else if(id.endsWith('-fan')){
      const parent=id==='gpu-fan'?'gpu-board':'psu';
      assert(Math.abs(delta.x)<1e-6);
      assert(Math.abs(delta.z-center(b.get(parent)[0]).z+center(initial.get(parent)[0]).z)<1e-6)
     }else assert(Math.hypot(delta.x,delta.y)<1e-6);
     if(frame===143&&pass===0)assert(id==='case-fan'?Math.abs(delta.x)>1:x.min.z>1.18,id)
    }
   }
  }
 }
})
test('desktop · distinct chip output, ATX page references and example manufacturing routes',()=>{
 const maker=get('makers','chip-fabrication');
 assert.notEqual(maker.output,maker.desc);
 const {sources}=get('tools','desktop').detailData;
 assert.match(sources.revision.url,/2\.01_199702\.PDF#page=3$/);
 assert.match(sources.spec.url,/2\.01_199702\.PDF#page=8$/);
 for(const id of ['pc-screw','pc-ssd-screw']){
  const screw=get('parts',id);
  assert.deepEqual(screw.makerIds,['heat-treatment-furnace']);
  assert.match(screw.process,/冷镦.*滚丝/);
 }
 assert.deepEqual(get('parts','pc-post').makerIds,['lathe']);
 assert.deepEqual(get('parts','pc-sink').makerIds,[]);
 assert.match(get('parts','pc-sink').process,/挤压.*未记录/);
})
test('laptop · lid seats on rim, hinge leaves meet pivots, cable concealed outside section',async()=>{
 const {k,m}=await setup('laptop');
 const list=id=>k.meshes.filter(o=>o.userData.part==='nb-'+id);
 const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);
 const cable=list('flex');
 const hinge=list('hinge'),radius=.103;
 const leaves=hinge.filter(o=>o.geometry.type==='BoxGeometry'&&o.geometry.parameters.width===.32);
 assert.equal(leaves.length,4);
 for(const a of [0,90,135]){
  m.sliders[0][3](a);m.tick(0);k.scene.updateMatrixWorld();
  for(const o of leaves){
   const moving=!!o.userData.leaf;
   const v=o.localToWorld(new T.Vector3(0,moving?-.027:.035,moving?-.0835:0));
   near(Math.hypot(v.y-.328,v.z+1.76),radius);
   const end=o.localToWorld(new T.Vector3(0,moving?.035:-.035,0));
   const surfaces=list(moving?'lid':'deck');
   near(Math.min(...surfaces.map(x=>new T.Box3().setFromObject(x,true).distanceToPoint(end))),0)
  }
  if(!a){
   const height=o=>new T.Box3().setFromObject(o,true);
   near(Math.max(...list('deck').map(o=>height(o).max.y)),Math.min(...list('bezel').map(o=>height(o).min.y)));
   assert(Math.max(...list('cap').map(o=>height(o).max.y))<height(list('display')[0]).min.y)
  }
  assert(cable.every(o=>!o.visible));m.focus('转轴');m.tick(0);assert(cable.every(o=>o.visible));
  m.focus('整体');m.tick(0)
 }
})
test('laptop · switch endpoints on supports, cooler on package and recipes',async()=>{
 const {m,k,act}=await setup('laptop');
 const meshes=id=>k.meshes.filter(o=>o.userData.part==='nb-'+id);
 const bounds=o=>new T.Box3().setFromObject(o,true);
 const cpu=bounds(meshes('cpu')[0]),shoe=bounds(meshes('pipe')[0]);
 assert(Math.abs(cpu.min.y-shoe.max.y)<1e-6&&cpu.min.x<shoe.min.x&&cpu.max.x>shoe.max.x);
 assert.deepEqual(get('parts','nb-display').makerIds,[]);
 assert.deepEqual(get('parts','nb-dome').materialIds,['silicone']);
 assert.deepEqual(get('parts','nb-screw').makerIds,get('parts','pc-screw').makerIds);
 assert(act('按键'));
 const cap=meshes('cap').find(o=>o.parent.userData.press),key=cap.parent;
 const [plate,film,upper]=key.children.filter(o=>o.userData.part==='nb-contact');
 for(const o of [plate,film,upper])assert(o.geometry.parameters.width>=cap.geometry.parameters.width);
 const pins=key.children.filter(o=>o.geometry.parameters.radiusTop===.01);
 assert.equal(pins.length,8);
 for(let i=0;i<144;i++){
  m.tick(1/60);k.scene.updateMatrixWorld();
  for(const p of pins){
   const b=bounds(p);
   assert(b.min.x>bounds(plate).min.x&&b.max.x<bounds(plate).max.x);
   assert(Math.min(Math.abs(b.min.y-bounds(upper).max.y),Math.abs(b.max.y-bounds(cap).min.y))<1e-6)
  }
 }
})
test('phone · both directions clear the actual side rails before any lateral travel',async()=>{
 const {m,act,k}=await setup('smartphone');
 const parts=names=>k.meshes.filter(o=>names.split(' ').includes(o.userData.part.slice(3)));
 const bounds=o=>new T.Box3().setFromObject(o,true);
 k.scene.updateMatrixWorld(true);
 const rails=parts('frame gap sim key').map(bounds);
 assert(rails.some(b=>b.min.x>1.25&&b.max.y-b.min.y>4));
 assert(rails.some(b=>b.max.x< -1.25&&b.max.y-b.min.y>4));
 const rim=Math.max(...rails.map(b=>b.max.z));
 const moving=parts('back cell board soc ram flash pm rf lens sensor winding magnet leaf shield graphite flex battery');
 const origin=moving.map(bounds),seen=new Set();
 for(const action of ['拆机演示','复位']){
  assert(act(action));let last=moving.map(bounds);
  for(let frame=0;frame<901;frame++){
   m.tick(1/60);k.scene.updateMatrixWorld();
   moving.forEach((o,i)=>{
    const b=bounds(o);
    for(const wall of rails)assert(!wall.intersectsBox(b),o.userData.part+' frame '+frame);
    if(Math.abs(b.min.x-origin[i].min.x)>1e-6)assert(b.min.z>rim+1.2,[frame,o.userData.part,b.min.z,rim,b.min.x,origin[i].min.x].join(":"));
    if(Math.abs(b.min.x-last[i].min.x)>1e-6){
     seen.add(action+o.userData.part);
     assert(Math.abs(b.min.z-last[i].min.z)<1e-6)
    }
    last[i]=b
   })
  }
  for(const id of ['back','cell','board'])assert(seen.has(action+'ph-'+id))
 }
 moving.forEach((o,i)=>assert(bounds(o).equals(origin[i])));
 for(const id of ['ph-touch','ph-panel'])assert.deepEqual(get('parts',id).makerIds,[]);
 assert.deepEqual(get('parts','ph-bolt').makerIds,get('parts','pc-screw').makerIds)
})
test('desktop · seven pitched blades per fan, half-pitch fins and axial guide clearance',async()=>{
 const {k,act,travel}=await setup('desktop');
 const byKey=id=>k.meshes.filter(o=>o.userData.part==='pc-'+id);
 const blades=k.meshes.filter(o=>o.geometry.type==='SphereGeometry');
 assert.equal(blades.length,6*7);
 assert.equal(blades.filter(o=>o.material.color.getHex()===0xb86b35).length,6);
 for(const b of blades)assert(b.rotation.y>=Math.PI/12&&b.rotation.y<=Math.PI/9);
 const fins=byKey('sink').filter(x=>x.geometry.parameters.width<.05);
 assert.equal(fins.length,40);
 assert.equal(byKey('shroud').length,4);
 assert(act('拆开'));travel(2.4,[['shroud','psu case panel gpu-fan sink']])
})
test('laptop · neutral keycaps, translucent silicone and recessed touch surface',async()=>{
 const {k,act,m}=await setup('laptop');
 const caps=k.meshes.filter(o=>o.userData.part==='nb-cap'&&!o.userData.legend);
 assert.equal(caps.length,60);
 assert.equal(new Set(caps.map(o=>o.material.color.getHex())).size,1);
 for(const cap of caps)assert.equal(cap.geometry.parameters.height,.03);
 for(const dome of k.meshes.filter(o=>o.userData.part==='nb-dome')){
  assert.equal(dome.material.color.getHex(),0xd6d3cb);
  assert(dome.material.opacity<1)
 }
 const pads=k.meshes.filter(o=>o.userData.part==='nb-pad');
 assert.equal(pads.length,2);assert(pads.every(o=>new T.Box3().setFromObject(o).max.y<.286));
 assert(act('按键'));m.tick(.05);
 assert.equal(caps.filter(o=>o.material.color.getHex()===0x347d80).length,1)
})
test('phone · glass finish, connector pairs, matte baffle hidden in cutaway',async()=>{
 const {k,m}=await setup('smartphone');
 const meshes=id=>k.meshes.filter(o=>o.userData.part==='ph-'+id);
 assert.equal(meshes('back')[0].material.roughness,.17);
 assert.equal(meshes('flex').filter(o=>o.material.color.getHex()===0x171e23).length,4);
 const baffle=meshes('lens').find(o=>o.geometry.type==='RingGeometry');
 assert(baffle.visible);m.focus('镜头剖切');m.tick(0);assert(!baffle.visible);
 for(const o of meshes('winding'))assert.equal(o.material.color.getHex(),0xb86b35)
})
