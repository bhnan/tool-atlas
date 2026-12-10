import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {graph,validateGraph,get,partUsers,materialUsers,makerUsers,parentParts,descendantParts,metrics,path} from '../dist/data/graph.js';

test('catalog and static pages have one source of truth',()=>{
 assert.equal(graph.tools.length,12);assert.equal(graph.tools.filter(t=>t.status==='已完成').length,6);
 for(const kind of ['parts','materials','makers'])for(const item of graph[kind])assert(existsSync(`dist/${kind}/${item.id}/index.html`));
 for(const tool of graph.tools.filter(t=>t.status==='已完成'))assert(existsSync(`dist/${tool.detail}index.html`));
 assert.equal(path('materials','wood','../../'),'../../materials/wood/');
});
test('reverse uses derive from forward ID references',()=>{
 assert.deepEqual(partUsers('shaft').map(x=>x.id),['hand-drill']);
 assert.deepEqual(materialUsers('wood').parts.map(x=>x.id),['shaft']);
 assert.deepEqual(materialUsers('birch').optionalTools.map(x=>x.id),['hand-drill']);
 assert.deepEqual(makerUsers('stone-hammer').map(x=>x.id),['tip']);
 assert.deepEqual(makerUsers('stone-flake').map(x=>x.id),['shaft']);
});
test('missing, duplicate and wrong-type references fail loudly',()=>{
 for(const mutate of [
  d=>d.parts[0].materialIds.push('not-a-material'),d=>d.parts[0].makerIds.push('not-a-maker'),
  d=>d.tools[0].detailData.partIds.push('not-a-part'),d=>d.tools[0].detailData.optionalMaterialIds.push('not-a-material'),
  d=>d.tools[1].from='not-a-tool',d=>d.parts.push({...d.parts[0]})
 ]){const copy=structuredClone(graph);mutate(copy);assert.throws(()=>validateGraph(copy));}
 assert.throws(()=>get('materials','missing'));
});
test('all produced pages use relative internal paths',()=>{
 for(const f of ['dist/index.html','dist/evolution/index.html','dist/tools/index.html','dist/tools/hand-drill/index.html','dist/tools/electric-drill/index.html','dist/tools/cnc-mill/index.html','dist/tools/manual-lathe/index.html','dist/tools/surface-grinder/index.html','dist/tools/box-furnace/index.html',...['parts','materials','makers'].flatMap(kind=>[`dist/${kind}/index.html`,...graph[kind].map(x=>`dist/${kind}/${x.id}/index.html`)])]){
  const text=readFileSync(f,'utf8');assert(!/\b(?:src|href)\s*=\s*["']\//i.test(text),f);
 }
});
test('documented links cannot omit their evidence',()=>{
 const copy=structuredClone(graph);copy.tools[1].relationType='documented';copy.tools[1].relationSource=null;
 assert.throws(()=>validateGraph(copy),/missing relation source/);
});
test('material media and attribution exist for each linked material',()=>{
 for(const m of graph.materials){assert(existsSync(`dist/${m.img}`),m.id);assert(m.author&&m.license&&m.licenseUrl&&m.imageUrl&&m.origin,m.id);}
});
test('all explicit part and maker IDs resolve',()=>{
 for(const part of graph.parts){for(const id of part.materialIds)assert.equal(get('materials',id).id,id);for(const id of part.makerIds)assert.equal(get('makers',id).id,id);}
});

test('subassemblies drive reverse uses and comparison metrics',()=>{
 assert.deepEqual(parentParts('armature-core').map(p=>p.id),['armature']);
 assert.deepEqual(partUsers('armature-core').map(t=>t.id),['electric-drill']);
 assert(descendantParts('electric-drill').some(p=>p.id==='chuck-jaw'));
 const h=metrics('hand-drill'),e=metrics('electric-drill');
 assert.deepEqual(h,{partTypes:3,majorTypes:3,materialTypes:3,makerTypes:3,longestChain:2});
 assert.deepEqual(e,{partTypes:20,majorTypes:16,materialTypes:6,makerTypes:7,longestChain:3});
 assert.equal(get('parts','chuck-jaw').quantity,3);assert.equal(get('parts','housing-screw').quantity,6);
});
test('cycles and missing nested references fail',()=>{
 const missing=structuredClone(graph);missing.parts.find(p=>p.id==='armature').childPartIds.push('not-real');assert.throws(()=>validateGraph(missing),/missing parts/);
 const cycle=structuredClone(graph);cycle.parts.find(p=>p.id==='armature-core').childPartIds=['armature'];assert.throws(()=>validateGraph(cycle),/cycle/);
 const source=structuredClone(graph);source.parts.find(p=>p.id==='armature-core').source='not-real';assert.throws(()=>validateGraph(source),/missing part source/);
});

test('electric part descriptions explain function and motor links use the official domain',()=>{
 const electric=descendantParts('electric-drill');
 assert.equal(electric.length,22);
 for(const p of electric){assert(p.desc.length>15,p.id);assert(!p.desc.includes('是本电钻教学模型的组成部分'),p.id)}
 assert(graph.tools.find(t=>t.id==='electric-drill').detailData.sources.motor.url.startsWith('https://www.energy.gov/'));
 assert(get('makers','coil-winder').source.startsWith('https://www.energy.gov/'));
});

test('CNC mill has an independent milling lane, valid complete references and shared uses',()=>{
 const tool=get('tools','cnc-mill');assert.equal(tool.lane,'铣削');assert.equal(tool.era,'现代');assert.equal(tool.from,null);assert.equal(tool.status,'已完成');assert.equal(metrics(tool.id).partTypes,22);
 assert.equal(get('parts','cnc-ball-screw').quantity,3);assert.equal(get('parts','cnc-ball-nut').quantity,3);assert.equal(get('parts','cnc-screw-support').quantity,6);assert.equal(get('parts','cnc-servo-motor').quantity,3);
 const matUsers=new Set(materialUsers('steel').parts.flatMap(p=>partUsers(p.id).map(t=>t.id))),makerUsersSet=new Set(makerUsers('lathe').flatMap(p=>partUsers(p.id).map(t=>t.id)));
 for(const id of ['electric-drill','cnc-mill']){assert(matUsers.has(id));assert(makerUsersSet.has(id))}
 for(const p of descendantParts(tool.id)){assert(p.desc.length>15,p.id);assert(tool.detailData.sources[p.source],p.id)}
 const copy=structuredClone(graph);copy.tools.find(t=>t.id==='cnc-mill').detailData.partIds.push('cnc-missing');assert.throws(()=>validateGraph(copy),/missing parts/);
 const sources=structuredClone(graph);sources.parts.find(p=>p.id==='cnc-frame').source='no-source';assert.throws(()=>validateGraph(sources),/missing part source/);
});

test('shared industrial descriptions are tool-neutral and CNC icons exist without drill housing or gear substitutions',()=>{
 for(const id of ['steel','copper','silicon-steel','engineering-plastic'])assert.doesNotMatch(`${get('materials',id).origin} ${get('materials',id).desc}`,/本模型|电钻|数控铣床/,id);
 for(const id of ['lathe','heat-treatment-furnace','coil-winder','stamping-press','injection-molding-machine'])assert.doesNotMatch(`${get('makers',id).desc} ${get('makers',id).output}`,/本模型|电钻|数控铣床/,id);
 const svg=readFileSync('dist/icons/encyclopedia.svg','utf8');
 for(const id of get('tools','cnc-mill').detailData.partIds){const part=get('parts',id);assert.ok(svg.includes(`id="${part.icon}"`),`${id}: missing ${part.icon}`);assert.notEqual(part.icon,'electric-housing');}
 for(const id of ['cnc-timing-belt','cnc-pulley'])assert.notEqual(get('parts',id).icon,'electric-gear');
});

test('manual lathe has a separate turning lane and validated maker backlinks',async()=>{
 const {makerTool}=await import('../dist/data/graph.js');const tool=get('tools','manual-lathe');
 assert.equal(tool.lane,'车削');assert.equal(tool.era,'近代');assert.equal(tool.from,null);assert.equal(tool.status,'已完成');assert.equal(makerTool('lathe').id,tool.id);
 assert.equal(metrics(tool.id).partTypes,tool.detailData.partIds.length);assert.ok(metrics(tool.id).partTypes>22);
 for(const id of tool.detailData.partIds){const p=get('parts',id);assert.ok(p.materialIds.length);assert.ok(tool.detailData.sources[p.source]);assert.ok(existsSync(`dist/parts/${id}/index.html`))}
});


test('surface grinder has a distinct lane, maker backlink and source-validated parts',async()=>{
 const {makerTool}=await import('../dist/data/graph.js'),tool=get('tools','surface-grinder');
 assert.equal(tool.lane,'磨削');assert.equal(tool.from,null);assert.equal(tool.status,'已完成');assert.equal(makerTool('grinding-machine').id,tool.id);
 assert.equal(metrics(tool.id).partTypes,tool.detailData.partIds.length);
 for(const id of tool.detailData.partIds){const p=get('parts',id);assert.ok(tool.detailData.sources[p.source]);assert.ok(existsSync(`dist/parts/${id}/index.html`))}
 const copy=structuredClone(graph);copy.tools.find(t=>t.id===tool.id).detailData.partIds.push('sg-missing');assert.throws(()=>validateGraph(copy),/missing parts/);
});

test('surface grinder part icons use available non-drill symbols',()=>{
 const svg=readFileSync('dist/icons/encyclopedia.svg','utf8');
 for(const part of descendantParts('surface-grinder')){assert.ok(svg.includes(`id="${part.icon}"`),`${part.id}: missing icon ${part.icon}`);assert.doesNotMatch(part.icon,/electric-housing|drill-tip|hand-drill/)}
});

test('machine maker entries use distinct appropriate symbols and hose lists all sourced layers',()=>{
 const svg=readFileSync('dist/icons/encyclopedia.svg','utf8');
 for(const [id,icon] of [['lathe','lathe-machine'],['grinding-machine','grinder-machine'],['heat-treatment-furnace','furnace-machine'],['foundry-equipment','foundry-machine'],['milling-machine','milling-machine']]){
  assert.equal(get('makers',id).icon,icon);assert.ok(svg.includes(`id="${icon}"`));
 }
 const hose=get('parts','sg-hose');assert.deepEqual(hose.materialIds,['nitrile-rubber','steel','polyurethane']);assert.equal(hose.quantity,3);
 assert.match(get('tools','surface-grinder').detailData.sources.hose.url,/Rubber-Hose-with-PU-Cover/);
 const n=get('materials','nitrile-rubber');assert.equal(n.author,'Cjp24');assert.equal(n.license,'CC BY-SA 3.0');assert.ok(existsSync(`dist/${n.img}`));
 const d=get('tools','surface-grinder').detailData;assert.match(d.sources.manual.label,/K\. O\. Lee/);assert.ok(d.evidence.some(e=>e.text.includes('0.0254')));
});


test('box furnace has a distinct lane, maker backlink, validated parts, source and icons',async()=>{
 const {makerTool}=await import('../dist/data/graph.js'),tool=get('tools','box-furnace'),svg=readFileSync('dist/icons/encyclopedia.svg','utf8');
 assert.equal(tool.lane,'热处理');assert.equal(tool.from,null);assert.equal(tool.status,'已完成');assert.equal(makerTool('heat-treatment-furnace').id,tool.id);
 assert.equal(metrics(tool.id).partTypes,17);assert.equal(metrics(tool.id).partTypes,tool.detailData.partIds.length);assert.equal(get('parts','bf-crossbeam').quantity,1);assert.equal(get('parts','bf-heater').quantity,8);assert.equal(get('parts','bf-wiring').quantity,4);
 for(const id of tool.detailData.partIds){const p=get('parts',id);assert.ok(tool.detailData.sources[p.source]);assert.ok(existsSync(`dist/parts/${id}/index.html`));assert.ok(svg.includes(`id="${p.icon}"`),id)}
 for(const id of ['refractory-brick','ceramic-fibre','nickel-chromium']){const m=get('materials',id);assert.ok(m.author&&m.license&&m.licenseUrl&&m.imageUrl&&existsSync(`dist/${m.img}`))}
 const copy=structuredClone(graph);copy.tools.find(t=>t.id===tool.id).detailData.partIds.push('bf-missing');assert.throws(()=>validateGraph(copy),/missing parts/);
});
