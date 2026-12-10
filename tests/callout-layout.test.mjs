import test from 'node:test';
import assert from 'node:assert/strict';
import {layoutCallouts} from '../dist/callout-layout.js';
function cross(a,b,c){return (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)}
function properCross(a,b,c,d){return cross(a,b,c)*cross(a,b,d)<-1e-7 && cross(c,d,a)*cross(c,d,b)<-1e-7}
function segments(p){return [[{x:p.x,y:p.y},{x:p.rail,y:p.y}],[{x:p.rail,y:p.y},{x:p.port,y:p.labelY-4}]]}
test('side assignment and visual order follow projected anchors',()=>{
 const rows=layoutCallouts({a:{x:320,y:70},b:{x:100,y:250},c:{x:220,y:50},d:{x:480,y:200}},600,500,['a','b','c','d']);
 assert.deepEqual(rows.map(x=>x.id),['c','b','a','d']);assert.deepEqual(rows.map(x=>x.side),['left','left','right','right']);
 for(const side of ['left','right']){const group=rows.filter(x=>x.side===side);for(let i=1;i<group.length;i++)assert(group[i].labelY>=group[i-1].labelY)}
 assert.throws(()=>layoutCallouts({},600,500,['missing']),/missing part marker/);
});
test('ordered common-rail routing has no crossings in many changing views',()=>{
 let seed=219;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/2**32}
 for(let run=0;run<500;run++){
  const points={};for(let i=0;i<16;i++)points['part-'+i]={x:15+570*random(),y:15+470*random()};
  const rows=layoutCallouts(points,600,500,Object.keys(points));assert.equal(rows.length,16);
  for(let a=0;a<rows.length;a++)for(let b=a+1;b<rows.length;b++)for(const s1 of segments(rows[a]))for(const s2 of segments(rows[b]))assert(!properCross(...s1,...s2),`crossing ${rows[a].id} ${rows[b].id}`);
 }
});
test('single selected or hovered part yields exactly one short label',()=>{
 const rows=layoutCallouts({one:{x:200,y:240},two:{x:420,y:150}},600,500,['two']);assert.equal(rows.length,1);assert.equal(rows[0].id,'two');assert.equal(rows[0].labelY,150);
});

test('CNC callouts reserve side gutters and top/bottom controls, including offscreen anchors',()=>{
 for(const [w,h] of [[635,594],[390,500],[250,300]])for(const x of [-500,0,1,w/2,w-1,w+500])for(const y of [-500,0,h/2,h+500]){
  const [p]=layoutCallouts({one:{x,y}},w,h,['one'],{safeMargins:true});
  assert.ok(p.textX>=5&&p.textX<=w-5,`label anchor outside: ${JSON.stringify(p)}`);
  assert.ok(p.labelY>=Math.min(90,h*.35)&&p.labelY<=h-Math.min(100,h*.35));
  assert.ok(p.y>=Math.min(75,h*.30)&&p.y<=h-Math.min(105,h*.35));assert.ok(p.textSpace>0);if(p.textAnchor==='end')assert.ok(p.textX-p.textSpace>=5);else assert.ok(p.textX+p.textSpace<=w-5);
 }
});


test('CNC safe-margin all-label routes remain non-crossing',()=>{
 let seed=219;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/2**32);
 for(let run=0;run<200;run++){const points={};for(let i=0;i<16;i++)points['part-'+i]={x:15+570*random(),y:15+470*random()};const rows=layoutCallouts(points,600,500,Object.keys(points),{safeMargins:true});for(let a=0;a<rows.length;a++)for(let b=a+1;b<rows.length;b++)for(const s1 of segments(rows[a]))for(const s2 of segments(rows[b]))assert(!properCross(...s1,...s2),`crossing ${rows[a].id} ${rows[b].id}`)}
});
